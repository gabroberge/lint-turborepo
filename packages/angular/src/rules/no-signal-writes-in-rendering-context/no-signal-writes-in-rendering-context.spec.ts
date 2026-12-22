import { offsetPosition } from "@gabroberge/oxlint-estree";
import type { LintResult } from "@gabroberge/oxlint-testing";
import { lines } from "@gabroberge/oxlint-testing";
import type { Linter } from "eslint";
import { describe, expect, it } from "vitest";

import { lintComponentFile } from "../../testing/lint-component-file";
import { lintTemplateFile } from "../../testing/lint-template-file";
import { noSignalWritesInRenderingContextRule } from "./no-signal-writes-in-rendering-context";
import { componentSource } from "./testing/component-source";
import { writesFixtureDir } from "./testing/fixture-dir";

const ruleId = "angular/no-signal-writes-in-rendering-context";

const WHY =
	"throws NG0600 at run time, since Angular does not allow writing a signal while it renders the template. Move the write to an event handler or an effect, or derive the value with `computed()`.";

/** The message for a write the template makes. */
function direct(call: string): string {
	return `\`${call}\` writes a signal in the template, which ${WHY}`;
}

/** The message for a write that a getter or a method of the component makes. */
function inMember(member: string, call: string): string {
	return `\`${member}\` is read while the template renders, and \`${call}\` in it writes a signal, which ${WHY}`;
}

/** Lint `code` as the component file of the fixture project, in place of its content on disk. */
function lint(code: string): LintResult {
	return lintComponentFile(noSignalWritesInRenderingContextRule, code, `${writesFixtureDir}/component.ts`);
}

/** Lint the component of the fixture project with `template` inline. */
function lintInline(template: string): Linter.LintMessage[] {
	return lint(componentSource(`template: \`${template}\``)).messages;
}

/** The messages for `code`, linted as the template file `name` of the fixture project. */
function lintTemplate(code: string, name: string): Linter.LintMessage[] {
	return lintTemplateFile(noSignalWritesInRenderingContextRule, code, `${writesFixtureDir}/${name}`);
}

describe("no-signal-writes-in-rendering-context meta", () => {
	it("is an error by default", () => {
		expect.assertions(1);

		expect(noSignalWritesInRenderingContextRule.defaultSeverity).toBe("error");
	});

	it("is not recommended, since it compiles the Angular project", () => {
		expect.assertions(1);

		expect(noSignalWritesInRenderingContextRule.meta?.docs?.recommended).toBe(false);
	});

	it("is a problem rule without a fix", () => {
		expect.assertions(2);

		expect(noSignalWritesInRenderingContextRule.meta?.type).toBe("problem");
		expect(noSignalWritesInRenderingContextRule.meta?.fixable).toBeUndefined();
	});
});

// The first typed lint builds the fixture's Angular program, which takes over 5 seconds on CI.
describe("no-signal-writes-in-rendering-context", { timeout: 60_000 }, () => {
	describe("writes that do not happen while the template renders", () => {
		it.each([
			["a signal read", "{{ counter() }}"],
			["a getter that writes no signal", "{{ quiet }}"],
			["a signal write in an event handler", '<button (click)="counter.set(0)">Reset</button>'],
			["a method call in an event handler", '<button (click)="markTouched()">Touch</button>'],
			["a two-way binding", '<p [(value)]="draft"></p>'],
			["a signal write inside untracked", "{{ untrackedWrite }}"],
			["a signal write in the callbacks of setTimeout, subscribe and effect", "{{ deferredWrite }}"],
			["the set of a Map", "{{ cache.set('a', 1) }}{{ mapWrite }}"],
			["an async method", "{{ load() }}"],
			["a write behind another call", "{{ indirect }}"],
			["a method that writes no signal", "{{ describe() }}"],
			["the property of a store that writes no signal", "{{ store.cache.size }}"],
			["a write the template makes through $any", "{{ $any(counter).set(1) }}"],
			["a name Angular resolves to nothing", "{{ missing.set(1) }}"]
		])("accepts %s", (_name, template) => {
			expect.assertions(1);

			expect(lintInline(template)).toStrictEqual([]);
		});
	});

	describe("signal writes in the template", () => {
		it.each([
			["a set in an interpolation", "{{ counter.set(1) }}", "counter.set(…)"],
			["an update in an interpolation", "{{ counter.update((value) => value + 1) }}", "counter.update(…)"],
			["a write read through this", "{{ this.counter.set(1) }}", "counter.set(…)"],
			["a write on a model", '{{ draft.set("a") }}', "draft.set(…)"],
			["a write on a linked signal", "{{ linked.set(1) }}", "linked.set(…)"],
			["a write on a signal of a store", "{{ store.total.set(1) }}", "total.set(…)"],
			["a write in a class binding", '<p [class.a]="touched.set(true)"></p>', "touched.set(…)"],
			["a write in an attribute binding", '<p [attr.title]="reads.update((n) => n + 1)"></p>', "reads.update(…)"],
			["a write in a control-flow expression", "@if (touched.set(true)) { <p></p> }", "touched.set(…)"],
			["a write in a @let", "@let total = counter.set(1);", "counter.set(…)"],
			["a write in a track expression", "@for (item of [1]; track counter.set(item)) {}", "counter.set(…)"],
			["a write in an argument", "{{ describe(counter.set(1)) }}", "counter.set(…)"]
		])("reports %s", (_name, template, call) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([{ message: direct(call), messageId: "directWrite", ruleId }]);
		});

		it("reports the whole call", () => {
			expect.assertions(1);

			const code = componentSource("template: `<p>{{ counter.set(1) }}</p>`");
			const position = offsetPosition(code, code.indexOf("counter.set(1)"));

			expect(lint(code).messages).toMatchObject([
				{ ...position, endColumn: position.column + "counter.set(1)".length }
			]);
		});

		it("reports a write of a host binding", () => {
			expect.assertions(1);

			const code = componentSource('host: { "[class.touched]": "touched.set(true)" }, template: ``');

			expect(lint(code).messages).toMatchObject([{ message: direct("touched.set(…)") }]);
		});

		it("does not report the write of a host listener", () => {
			expect.assertions(1);

			const code = componentSource('host: { "(click)": "touched.set(true)" }, template: ``');

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("signal writes in a getter or a method", () => {
		it.each([
			["a getter that updates a signal", "{{ label }}", "label", "reads.update(…)"],
			["a method that sets a signal", "{{ markTouched() }}", "markTouched", "touched.set(…)"],
			["a getter that sets a model", "{{ modelWrite }}", "modelWrite", "draft.set(…)"],
			["a getter that sets a linked signal", "{{ linkedWrite }}", "linkedWrite", "linked.set(…)"],
			["a getter of a store", "{{ store.stale }}", "stale", "total.set(…)"],
			["a getter read in a binding", '<p [title]="label"></p>', "label", "reads.update(…)"],
			["a getter read after a safe navigation", "{{ store?.stale }}", "stale", "total.set(…)"],
			["a method called with an argument", "{{ markTouched() ? 1 : 2 }}", "markTouched", "touched.set(…)"]
		])("reports %s", (_name, template, member, call) => {
			expect.assertions(1);

			expect(lintInline(template)).toMatchObject([
				{ message: inMember(member, call), messageId: "writeInMember", ruleId }
			]);
		});

		it("reports the member read of a getter, and the call of a method", () => {
			expect.assertions(2);

			const code = componentSource("template: `<p>{{ label }}{{ this.markTouched() }}</p>`");
			const [getter, method] = lint(code).messages;

			expect(getter).toMatchObject(offsetPosition(code, code.indexOf("label }}")));
			expect(method).toMatchObject({
				...offsetPosition(code, code.indexOf("this.markTouched()")),
				endColumn: offsetPosition(code, code.indexOf("this.markTouched()")).column + "this.markTouched()".length
			});
		});

		it("reports a getter, and a method, read by a host binding", () => {
			expect.assertions(1);

			const code = componentSource(
				'host: { "[class.touched]": "markTouched()", "[title]": "label" }, template: ``'
			);

			expect(lint(code).messages).toMatchObject([
				{ message: inMember("markTouched", "touched.set(…)") },
				{ message: inMember("label", "reads.update(…)") }
			]);
		});

		it("reports the example of the rule", () => {
			expect.assertions(1);

			const code = lines(
				'import { Component, signal } from "@angular/core";',
				"",
				"@Component({",
				'	selector: "app-counter",',
				"	template: `",
				"		<p>{{ label }}</p>",
				'		<button (click)="count.set(0)">Reset</button>',
				"	`,",
				'	host: { "[class.touched]": "markTouched()" }',
				"})",
				"export class Counter {",
				"	protected readonly count = signal(0);",
				"	protected readonly reads = signal(0);",
				"	protected readonly touched = signal(false);",
				"",
				"	protected get label(): string {",
				"		this.reads.update((reads) => reads + 1);",
				"",
				"		return `Count: ${this.count()}`;",
				"	}",
				"",
				"	protected markTouched(): boolean {",
				"		this.touched.set(true);",
				"",
				"		return true;",
				"	}",
				"}"
			);

			expect(lint(code).messages).toMatchObject([
				{ message: inMember("label", "reads.update(…)") },
				{ message: inMember("markTouched", "touched.set(…)") }
			]);
		});
	});

	describe("disable comments", () => {
		it("leaves a write of an inline template that a TypeScript comment disables", () => {
			expect.assertions(1);

			const code = lines(`/* eslint-disable ${ruleId} */`, componentSource("template: `{{ counter.set(1) }}`"));

			expect(lint(code).messages).toStrictEqual([]);
		});
	});

	describe("template files", () => {
		it("reports a write where the template file writes it", () => {
			expect.assertions(1);

			const code = "<p>{{ stale }}</p>\n<p>{{ reads.set(1) }}</p>";

			expect(lintTemplate(code, "panel.html")).toMatchObject([
				{ line: 1, message: inMember("stale", "reads.set(…)"), ruleId },
				{ line: 2, message: direct("reads.set(…)"), ruleId }
			]);
		});

		it("accepts a template file that writes no signal", () => {
			expect.assertions(1);

			expect(lintTemplate("<h1>{{ title() }}</h1>", "panel.html")).toStrictEqual([]);
		});

		it("names the components in which the template writes a signal, when it is in some", () => {
			expect.assertions(1);

			expect(lintTemplate("{{ label }}", "shared.html")).toMatchObject([
				{
					message: `In \`First\`, \`label\` is read while the template renders, and \`reads.update(…)\` in it writes a signal, which ${WHY}`,
					messageId: "writeInMemberInComponents"
				}
			]);
		});
	});
});
