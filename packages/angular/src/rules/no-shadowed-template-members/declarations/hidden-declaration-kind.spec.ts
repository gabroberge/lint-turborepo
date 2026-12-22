import { parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { hiddenDeclarationKind } from "./hidden-declaration-kind";
import { templateDeclarations } from "./template-declarations";

/** What the declaration of `template` at `index` hides, the last one by default. */
function hiddenBy(template: string, index = -1): ReturnType<typeof hiddenDeclarationKind> {
	const declaration = templateDeclarations(parseTemplate(template, "component.ts").nodes).at(index);

	if (declaration === undefined) {
		throw new Error("The template declares nothing");
	}

	return hiddenDeclarationKind(declaration);
}

describe(hiddenDeclarationKind, () => {
	it.each([
		["the scope that encloses it", "@let a = 1; @if (b) { @let a = 2; }", "`@let` declaration"],
		[
			"a scope that encloses the enclosing one",
			"@for (a of c; track a) { @if (b) { @let a = 2; } }",
			"`@for` item"
		],
		["the nearest declaration", "@let a = 1; @if (b; as a) { @if (c) { @let a = 2; } }", "`@if` alias"]
	])("gives what %s declares", (_name, template, kind) => {
		expect.assertions(1);

		expect(hiddenBy(template)).toBe(kind);
	});

	it("gives what an enclosing scope declares after the declaration", () => {
		expect.assertions(1);

		expect(hiddenBy("@if (b) { @let a = 2; } @let a = 1;", 0)).toBe("`@let` declaration");
	});

	it.each([
		["the same scope declares the name", "@let a = 1; @let a = 2;"],
		["a sibling scope declares the name", "@if (b) { @let a = 1; } @if (c) { @let a = 2; }"],
		["an enclosed scope declares the name", "@if (b) { @let a = 1; } @let a = 2;"],
		["no scope declares the name", "@let a = 1;"]
	])("gives nothing when %s", (_name, template) => {
		expect.assertions(1);

		expect(hiddenBy(template)).toBeNull();
	});
});
