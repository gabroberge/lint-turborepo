import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { fixtureContexts } from "../../../testing/fixture-contexts";
import type { TemplateContext } from "../../../workspace";
import { unusedMembersFixtureDir } from "../testing/fixture-dir";
import { inlineContext } from "../testing/inline-context";
import { extendedClasses } from "./extended-classes";

/** The context of the first component of the fixture's file `name`, as written on disk. */
function onDisk(name: string): TemplateContext {
	const [context] = fixtureContexts(
		unusedMembersFixtureDir,
		name,
		readFileSync(`${unusedMembersFixtureDir}/${name}`, "utf8")
	);
	if (context === undefined) {
		throw new Error(`${name} declares no component`);
	}

	return context;
}

describe(extendedClasses, { timeout: 60_000 }, () => {
	it("holds a component that a class of another file extends", () => {
		expect.assertions(1);

		const context = onDisk("base.ts");

		expect(extendedClasses(context).has(context.declaration)).toBe(true);
	});

	it("holds a component that a class expression of its file extends", () => {
		expect.assertions(1);

		const context = inlineContext("", "protected total = 0;");
		const code = `${context.declaration.getSourceFile().text}\nexport const Wider = class extends Panel {};`;
		const [extended] = fixtureContexts(unusedMembersFixtureDir, "component.ts", code);

		expect(extended !== undefined && extendedClasses(extended).has(extended.declaration)).toBe(true);
	});

	it("does not hold a component no class extends", () => {
		expect.assertions(1);

		const context = onDisk("panel.ts");

		expect(extendedClasses(context).has(context.declaration)).toBe(false);
	});

	it("reads the files once per program", () => {
		expect.assertions(1);

		expect(extendedClasses(onDisk("panel.ts"))).toBe(extendedClasses(onDisk("shared.ts")));
	});
});
