import { ASTWithSource, Interpolation, TmplAstBoundText } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { componentContext } from "../testing/component-context";
import { fixtureDir } from "../testing/fixture-dir";
import { isUnsafeAny } from "./is-unsafe-any";

const members = [
	"	readonly rows = signal<any[]>([]);",
	'	typed = "";',
	"	mystery: unknown;",
	"	payload: any;"
].join("\n");

/** Whether `isUnsafeAny` tells the expression `source`, interpolated by the template of a component with members of several types. */
function tells(source: string): boolean {
	const code = [
		'import { Component, signal } from "@angular/core";',
		"",
		`@Component({ selector: "app-root", template: \`{{ ${source} }}\` })`,
		"export class AppComponent {",
		members,
		"}"
	].join("\n");
	const { context } = componentContext(code, `${fixtureDir("no-unsafe-template-member-access")}/component.ts`);
	const [text] = context.nodes;
	if (!(text instanceof TmplAstBoundText) || !(text.value instanceof ASTWithSource)) {
		throw new Error("The template is no interpolation");
	}

	const interpolation: unknown = text.value.ast;
	if (!(interpolation instanceof Interpolation) || interpolation.expressions[0] === undefined) {
		throw new Error("The template is no interpolation");
	}

	return isUnsafeAny(context, interpolation.expressions[0]);
}

describe(isUnsafeAny, { timeout: 60_000 }, () => {
	it.each([
		["a value that Angular types any", "payload"],
		["a member of a value typed any", "payload.user"]
	])("tells %s", (_name, source) => {
		expect.assertions(1);

		expect(tells(source)).toBe(true);
	});

	it.each([
		["a typed value", "typed"],
		["an unknown value", "mystery"],
		["a name that Angular could not resolve", "missing"],
		["a list of any", "rows()"],
		["a cast", "$any(typed)"],
		["a member of a cast", "$any(typed).user"]
	])("does not tell %s", (_name, source) => {
		expect.assertions(1);

		expect(tells(source)).toBe(false);
	});
});
