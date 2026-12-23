import { describe, expect, it } from "vitest";

import { templateDeclarations } from "../declarations/template-declarations";
import { inlineContext } from "../testing/inline-context";
import { isQueriedReference } from "./is-queried-reference";

/** Whether each declaration of `name` in `template` is the reference its query resolves to. */
function queried(template: string, name: string): boolean[] {
	const { context } = inlineContext(template);
	const declarations = templateDeclarations(context.nodes);

	return declarations
		.filter((declaration) => declaration.name === name)
		.map((declaration) => isQueriedReference(context, declaration, declarations));
}

describe(isQueriedReference, { timeout: 60_000 }, () => {
	it.each([
		["viewChild()", "<dialog #dialog></dialog>", "dialog"],
		["viewChild.required()", "<input #menuItem />", "menuItem"],
		["a query, in an `<ng-template>`", "<ng-template><dialog #dialog></dialog></ng-template>", "dialog"],
		["a query, in a block", "@if (title()) { <dialog #dialog></dialog> }", "dialog"],
		[
			"a query, in the `@empty` of a `@for`",
			"@for (o of items; track o.id) {} @empty { <p #dialog></p> }",
			"dialog"
		]
	])("tells the reference of %s", (_name, template, name) => {
		expect.assertions(1);

		expect(queried(template, name)).toStrictEqual([true]);
	});

	it.each([
		["a query given another name", "<p #anchor></p>", "anchor"],
		["a query with a `read` option", "<p #native></p>", "native"],
		["a plural query", "<p #panes></p>", "panes"],
		["a content query", "<p #slot></p>", "slot"],
		["a decorated view query", "<p #legacy></p>", "legacy"],
		["a decorated content query", "<p #projected></p>", "projected"],
		["a function named viewChild that is not Angular's", "<p #lookalike></p>", "lookalike"],
		["a member that is no query", "<p #title></p>", "title"],
		["no member", "<p #field></p>", "field"]
	])("does not tell a reference named after %s", (_name, template, name) => {
		expect.assertions(1);

		expect(queried(template, name)).toStrictEqual([false]);
	});

	it("does not tell a reference in a `@for`, which the query matches once", () => {
		expect.assertions(1);

		expect(queried("@for (o of items; track o.id) { <dialog #dialog></dialog> }", "dialog")).toStrictEqual([false]);
	});

	it("does not tell a reference in a block that a `@for` encloses", () => {
		expect.assertions(1);

		const template = "@for (o of items; track o.id) { @if (o.id) { <dialog #dialog></dialog> } }";

		expect(queried(template, "dialog")).toStrictEqual([false]);
	});

	it("tells none of the references that share the name, of which the query matches one", () => {
		expect.assertions(1);

		const template = "@if (title()) { <dialog #dialog></dialog> } @else { <dialog #dialog></dialog> }";

		expect(queried(template, "dialog")).toStrictEqual([false, false]);
	});

	it("does not tell another kind of declaration", () => {
		expect.assertions(1);

		expect(queried("@let dialog = 1;", "dialog")).toStrictEqual([false]);
	});

	it("tells the reference next to another kind of declaration of the name", () => {
		expect.assertions(1);

		const template = "<dialog #dialog></dialog> @if (title()) { @let dialog = 1; }";

		expect(queried(template, "dialog")).toStrictEqual([true, false]);
	});
});
