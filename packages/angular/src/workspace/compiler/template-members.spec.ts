import { describe, expect, it } from "vitest";

import { fixtureClass } from "../testing/fixture-class";
import { fixtureProgram } from "../testing/fixture-program";
import { withTemplateContext } from "../testing/with-template-context";
import { angularCompiler } from "./angular-compiler";
import { templateMembers } from "./template-members";

/** The names of the members that the template and the host of a component of the fixture reference, sorted. */
function memberNames(file: string, component: string): string[] {
	const { ts } = angularCompiler();
	const members = templateMembers(fixtureProgram(), fixtureClass(file, component));

	return [...members].map((declaration) => ts.getNameOfDeclaration(declaration)?.getText() ?? "").toSorted();
}

describe(templateMembers, { timeout: 60_000 }, () => {
	it.each([
		["a member read by a @let", "count"],
		["a member read by a @for and its track expression", "items"],
		["a method called in a track expression", "key"],
		["a member read and written by an event listener", "flag"],
		["a member read through this", "name"],
		["a member of a host binding", "active"],
		["a method of a host listener", "toggle"]
	])("gives %s", (_name, member) => {
		expect.assertions(1);

		expect(memberNames("uses.ts", "Uses")).toContain(member);
	});

	it("gives both accessors of a property the template assigns", () => {
		expect.assertions(1);

		expect(memberNames("uses.ts", "Uses").filter((name) => name === "total")).toHaveLength(2);
	});

	it.each([
		["a member that a #ref of the same name hides", "label"],
		["a member the template does not reference", "unused"]
	])("leaves %s", (_name, member) => {
		expect.assertions(1);

		expect(memberNames("uses.ts", "Uses")).not.toContain(member);
	});

	it("gives the members an inline template references", () => {
		expect.assertions(1);

		expect(memberNames("uses.ts", "InlineUses")).toStrictEqual(["shown"]);
	});

	it("gives a parameter property", () => {
		expect.assertions(1);

		const panel = [
			'import { Component, ElementRef } from "@angular/core";',
			'@Component({ selector: "app-panel", template: "{{ host.nativeElement }}" })',
			"export class Panel {",
			"	constructor(readonly host: ElementRef) {}",
			"}"
		].join("\n");
		const kinds = withTemplateContext({ "panel.ts": panel }, "Panel", (context) =>
			[...context.templateMembers()].map((member) => angularCompiler().ts.SyntaxKind[member.kind])
		);

		expect(kinds).toStrictEqual(["Parameter"]);
	});

	it("gives nothing for a class that is no component", () => {
		expect.assertions(1);

		expect(memberNames("inline.ts", "Plain")).toStrictEqual([]);
	});
});
