import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { componentContext } from "../testing/component-context";
import { fixtureDir } from "../testing/fixture-dir";
import type { ComponentMember } from "./component-member";
import { componentMembers } from "./component-members";

const MEMBERS = lines(
	'import { Component, ElementRef, HostListener, input, OnInit, output, viewChild } from "@angular/core";',
	"",
	"class Base {",
	"	shared(): void {}",
	"}",
	"",
	"interface Named {",
	"	label: string;",
	"}",
	"",
	'@Component({ selector: "app-members", template: "" })',
	"export class Members extends Base implements OnInit, Named {",
	'	readonly name = input("");',
	"	readonly saved = output();",
	'	readonly field = viewChild("field");',
	"	static count = 0;",
	"	#secret = 1;",
	'	["computed"] = 2;',
	'	label = "";',
	"	plain = 1;",
	"	protected guarded = 2;",
	"	private hidden = 3;",
	'	"quoted" = 4;',
	"",
	"	constructor(private readonly host: ElementRef) {",
	"		super();",
	"	}",
	"",
	"	get total(): number {",
	"		return this.plain;",
	"	}",
	"",
	"	set total(value: number) {",
	"		this.plain = value;",
	"	}",
	"",
	"	ngOnInit(): void {}",
	"",
	"	override shared(): void {}",
	"",
	'	@HostListener("click")',
	"	clicked(): void {}",
	"",
	"	pick(value: string): void;",
	"	pick(value: number): void;",
	"	pick(value: unknown): void {}",
	"}"
);

/** The members of the component of `code`, linted as the fixture's component file. */
function membersOf(code: string): ComponentMember[] {
	return componentMembers(componentContext(code, `${fixtureDir("component-members")}/component.ts`).context);
}

describe(componentMembers, { timeout: 60_000 }, () => {
	it("gives the plain members by name, in the order the class writes them", () => {
		expect.assertions(1);

		expect(membersOf(MEMBERS).map((member) => member.name)).toStrictEqual([
			"plain",
			"guarded",
			"hidden",
			"quoted",
			"host",
			"total",
			"pick"
		]);
	});

	it.each([
		["plain", "public"],
		["guarded", "protected"],
		["hidden", "private"],
		["host", "private"]
	])("gives the accessibility of %s", (name, accessibility) => {
		expect.assertions(1);

		expect(membersOf(MEMBERS).find((member) => member.name === name)?.accessibility).toBe(accessibility);
	});

	it.each([
		["both accessors", "total", 2],
		["each overload", "pick", 3]
	])("gives %s of a name", (_name, name, count) => {
		expect.assertions(1);

		expect(membersOf(MEMBERS).find((member) => member.name === name)?.declarations).toHaveLength(count);
	});

	it("gives the name of the first declaration", () => {
		expect.assertions(1);

		expect(
			membersOf(MEMBERS)
				.find((member) => member.name === "total")
				?.nameNode.getText()
		).toBe("total");
	});
});
