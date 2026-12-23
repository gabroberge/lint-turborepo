import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { DeclarationCollector } from "./declaration-collector";
import type { TemplateDeclaration } from "./template-declaration";

/** The declaration of `name` in `template`. Throws when there is none. */
function declarationOf(template: string, name: string): TemplateDeclaration {
	const declaration = declarationsOf(template).find((candidate) => candidate.name === name);

	if (declaration === undefined) {
		throw new Error(`${template} does not declare ${name}`);
	}

	return declaration;
}

/** What `template` declares, in collecting order. */
function declarationsOf(template: string): TemplateDeclaration[] {
	const collector = new DeclarationCollector();

	for (const node of parseTemplate(template, "component.ts").nodes) {
		collector.visit(node);
	}

	return collector.declarations;
}

/** The kind and the name of each declaration of `template`. */
function declared(template: string): string[] {
	return declarationsOf(template).map((declaration) => `${declaration.kind} ${declaration.name}`);
}

describe(DeclarationCollector, () => {
	describe("declarations", () => {
		it.each([
			["a `@let`", "@let a = 1;", ["`@let` declaration a"]],
			[
				"the item and the aliases of a `@for`",
				"@for (a of b; let i = $index; track a) {}",
				["`@for` item a", "`@for` alias i"]
			],
			["the alias of an `@if`", "@if (b; as a) {}", ["`@if` alias a"]],
			["the alias of an `@else if`", "@if (b) {} @else if (c; as a) {}", ["`@if` alias a"]],
			[
				"the variables of an `<ng-template>`",
				'<ng-template let-a let-b="c"></ng-template>',
				["template variable a", "template variable b"]
			],
			[
				"the variables of a structural directive",
				'<p *ngFor="let a of b; let i = index"></p>',
				["template variable a", "template variable i"]
			],
			["a reference", "<p #a></p>", ["template reference a"]],
			[
				"the parameters of an arrow function",
				"{{ b.map((a, c) => a) }}",
				["arrow function parameter a", "arrow function parameter c"]
			],
			[
				"a parameter in a `track` expression",
				"@for (a of b; track b.find((c) => c)) {}",
				["`@for` item a", "arrow function parameter c"]
			],
			["a parameter in a `@defer` trigger", "@defer (when b.some((a) => a)) {}", ["arrow function parameter a"]]
		])("collects %s", (_name, template, expected) => {
			expect.assertions(1);

			expect(declared(template)).toStrictEqual(expected);
		});

		it("leaves out the implicit variables of a `@for`", () => {
			expect.assertions(1);

			expect(declared("@for (a of b; track a) { {{ $index }} }")).toStrictEqual(["`@for` item a"]);
		});

		it("collects nothing from a template that declares nothing", () => {
			expect.assertions(1);

			expect(declared("<p>{{ a }}</p>")).toStrictEqual([]);
		});

		it("gives the span of the declared name", () => {
			expect.assertions(1);

			expect(declarationOf("<p #name></p>", "name").span).toStrictEqual({ end: 8, start: 4 });
		});
	});

	describe("scopes", () => {
		it("declares in the scope that encloses a `@let` and a reference of the template", () => {
			expect.assertions(2);

			const a = declarationOf("@let a = 1; <p #b></p>", "a");
			const b = declarationOf("@let a = 1; <p #b></p>", "b");

			expect(a.scope.parent).toBeNull();
			expect(b.scope.parent).toBeNull();
		});

		it("declares the reference of an `<ng-template>` in the scope that encloses it", () => {
			expect.assertions(1);

			expect(declarationOf("<ng-template #a let-b></ng-template>", "a").scope.parent).toBeNull();
		});

		it.each([
			["an `@if` branch", "@if (c) { @let a = 1; }"],
			["a `@for`", "@for (b of c; track b) { @let a = 1; }"],
			["the `@empty` of a `@for`", "@for (b of c; track b) {} @empty { @let a = 1; }"],
			["a `@switch` case", "@switch (c) { @case (1) { @let a = 1; } }"],
			["a `@defer`", "@defer { @let a = 1; }"],
			["the `@placeholder` of a `@defer`", "@defer {} @placeholder { @let a = 1; }"],
			["the `@loading` of a `@defer`", "@defer {} @loading { @let a = 1; }"],
			["the `@error` of a `@defer`", "@defer {} @error { @let a = 1; }"],
			["an `<ng-template>`", "<ng-template><p #a></p></ng-template>"],
			["a structural directive", '<p *ngIf="c"><b #a></b></p>'],
			["an arrow function", "{{ c.map((a) => a) }}"]
		])("opens a scope in %s", (_name, template) => {
			expect.assertions(2);

			const { scope } = declarationOf(template, "a");

			expect(scope.parent).not.toBeNull();
			expect(scope.declared.get("a")).toBeDefined();
		});

		it.each([
			["the scope of the items of a `@for`", "@for (b of c; track b) { <p #a></p> }"],
			["a block that a `@for` encloses", "@for (b of c; track b) { @if (b) { <p #a></p> } }"],
			[
				"an `<ng-template>` that a `@for` encloses",
				"@for (b of c; track b) { <ng-template><p #a></p></ng-template> }"
			]
		])("marks %s as repeated", (_name, template) => {
			expect.assertions(1);

			expect(declarationOf(template, "a").scope.repeated).toBe(true);
		});

		it.each([
			["the template", "<p #a></p>"],
			["a block", "@if (c) { <p #a></p> }"],
			["an `<ng-template>`", "<ng-template><p #a></p></ng-template>"],
			["the `@empty` of a `@for`", "@for (b of c; track b) {} @empty { <p #a></p> }"],
			["what follows a `@for`", "@for (b of c; track b) {} @if (c) { <p #a></p> }"]
		])("does not mark %s as repeated", (_name, template) => {
			expect.assertions(1);

			expect(declarationOf(template, "a").scope.repeated).toBe(false);
		});

		it("keeps the declarations of the main block of a `@defer` out of its placeholder", () => {
			expect.assertions(1);

			const [main, placeholder] = declarationsOf("@defer { @let a = 1; } @placeholder { @let b = 1; }");

			expect(placeholder?.scope.parent).toBe(main?.scope.parent);
		});

		it("keeps the `@for` item out of its `@empty`", () => {
			expect.assertions(1);

			const [item, empty] = declarationsOf("@for (a of c; track a) {} @empty { @let b = 1; }");

			expect(empty?.scope.parent).toBe(item?.scope.parent);
		});

		it("scopes an arrow function in an `@if` expression to the scope that encloses the branch", () => {
			expect.assertions(1);

			const [parameter, alias] = declarationsOf("@if (c.find((a) => a); as b) {}");

			expect(parameter?.scope.parent).toBe(alias?.scope.parent);
		});
	});

	describe("values that are the member's own", () => {
		it.each([
			["a `@let`", "@let a = a();"],
			["an `@if` alias", "@if (a; as a) {}"],
			["an `@else if` alias", "@if (b) {} @else if (a(); as a) {}"],
			["an `*ngIf` alias", '<p *ngIf="a as a"></p>']
		])("tells %s", (_name, template) => {
			expect.assertions(1);

			expect(declarationOf(template, "a").ownValue).toBe(true);
		});

		it.each([
			["a `@let` of another member", "@let a = b();"],
			["an `@if` alias of another member", "@if (b; as a) {}"],
			["an `*ngIf` alias of a pipe", '<p *ngIf="a | async as a"></p>'],
			["an `*ngFor` variable", '<p *ngFor="let a of a"></p>'],
			["a `@for` item", "@for (a of a; track a) {}"],
			["a reference", "<p #a></p>"]
		])("does not tell %s", (_name, template) => {
			expect.assertions(1);

			expect(declarationOf(template, "a").ownValue).toBe(false);
		});
	});
});
