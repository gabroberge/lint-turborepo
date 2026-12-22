import type { PropertyRead } from "@angular/compiler";
import { lines, withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { angularWorkspace } from "./angular-workspace";
import type { TemplateContext } from "./compiler/template-context";
import { templateFileContexts } from "./compiler/template-file-contexts";
import type { ComponentFinding } from "./component-findings";
import { componentFindings } from "./component-findings";
import { fixtureProgram } from "./testing/fixture-program";
import { fixturesDir } from "./testing/fixtures-dir";
import { projectFiles } from "./testing/project-files";
import { propertyReads } from "./testing/property-reads";
import { workspaceFixture } from "./testing/workspace-fixture";

/** Two components of one file, each with a template of its own. */
const PANELS = lines(
	'import { Component } from "@angular/core";',
	'@Component({ selector: "app-first", template: "{{ first }}" })',
	"export class First {",
	"	protected readonly first = 1;",
	"}",
	'@Component({ selector: "app-second", template: "{{ second }}" })',
	"export class Second {",
	"	protected readonly second = 2;",
	"}"
);

const spanOf = (read: PropertyRead): PropertyRead["sourceSpan"] => read.sourceSpan;

/** The property reads found in the components of `PANELS` named in `components`. */
function panelFindings(components: readonly string[]): ComponentFinding<PropertyRead>[] {
	return withTemporaryDirectory(fixturesDir, projectFiles({ "panels.ts": PANELS }), (directory) => {
		const contexts = angularWorkspace(0).templateContexts(`${directory}/panels.ts`, PANELS);

		return componentFindings(
			contexts,
			(context) => propertyReads(context.nodes).filter(() => components.includes(context.component)),
			spanOf
		);
	});
}

/** The contexts of the template file the fixture's `First` and `Second` components share. */
function sharedContexts(): TemplateContext[] {
	return templateFileContexts(fixtureProgram(), `${workspaceFixture}/app/shared.html`) ?? [];
}

describe(componentFindings, { timeout: 60_000 }, () => {
	it("gives nothing without contexts", () => {
		expect.assertions(1);

		expect(componentFindings<PropertyRead>([], () => [], spanOf)).toStrictEqual([]);
	});

	describe("for components that share a template", () => {
		it("gives once what is found in each of them", () => {
			expect.assertions(1);

			const findings = componentFindings(sharedContexts(), (context) => propertyReads(context.nodes), spanOf);

			expect(findings).toMatchObject([{ components: ["First", "Second"], everywhere: true }]);
		});

		it("gives the components in which something is found, when it is not found in each", () => {
			expect.assertions(1);

			const findings = componentFindings(
				sharedContexts(),
				(context) => propertyReads(context.nodes).filter(() => context.component === "Second"),
				spanOf
			);

			expect(findings).toMatchObject([{ components: ["Second"], everywhere: false }]);
		});

		it("gives once what a component finds twice at the same span", () => {
			expect.assertions(1);

			const findings = componentFindings(
				sharedContexts(),
				(context) => [...propertyReads(context.nodes), ...propertyReads(context.nodes)],
				spanOf
			);

			expect(findings).toMatchObject([{ components: ["First", "Second"], everywhere: true }]);
		});

		it("gives the finding of the first component it is found in", () => {
			expect.assertions(1);

			const [first] = sharedContexts();
			const findings = componentFindings(sharedContexts(), (context) => propertyReads(context.nodes), spanOf);

			expect(findings.map(({ finding }) => finding)).toStrictEqual(propertyReads(first?.nodes ?? []));
		});
	});

	describe("for components that each write a template in the same file", () => {
		it("gives what is found in one of them as found everywhere", () => {
			expect.assertions(1);

			expect(panelFindings(["First"])).toMatchObject([{ components: ["First"], everywhere: true }]);
		});

		it("gives what is found in each of them apart", () => {
			expect.assertions(1);

			expect(panelFindings(["First", "Second"])).toMatchObject([
				{ components: ["First"], everywhere: true },
				{ components: ["Second"], everywhere: true }
			]);
		});
	});
});
