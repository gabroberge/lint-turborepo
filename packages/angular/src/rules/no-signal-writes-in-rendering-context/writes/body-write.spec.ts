import { describe, expect, it } from "vitest";

import { typescript } from "../../../workspace";
import { templateMembers } from "../template/template-members";
import { inlineContext } from "../testing/inline-context";
import { bodyWrite } from "./body-write";

function missing(name: string): never {
	throw new Error(`${name} is not read as a member of the component`);
}

/** The first write of the getter or the method `name` of the component of the fixture project, or `null`. */
function writeOf(name: string): string | null {
	const { context } = inlineContext(`{{ ${name} }}`);
	const [read] = templateMembers(context.nodes).reads;
	const symbol = context.symbolOf(read ?? missing(name));
	const [declaration] = context.tsSymbolOf(symbol ?? missing(name))?.declarations ?? [];
	const ts = typescript();

	if (
		declaration === undefined ||
		!(ts.isGetAccessorDeclaration(declaration) || ts.isMethodDeclaration(declaration))
	) {
		throw new Error(`${name} is no getter or method of the component`);
	}

	return bodyWrite(context.checker, declaration);
}

describe(bodyWrite, { timeout: 60_000 }, () => {
	it.each([
		["an update of a signal in a getter", "label", "reads.update(…)"],
		["a set of a signal in a method", "markTouched", "touched.set(…)"],
		["a set of a model", "modelWrite", "draft.set(…)"],
		["a set of a linked signal", "linkedWrite", "linked.set(…)"]
	])("gives %s", (_name, member, expected) => {
		expect.assertions(1);

		expect(writeOf(member)).toBe(expected);
	});

	it.each([
		["a body that writes no signal", "quiet"],
		["a write in the callbacks of untracked", "untrackedWrite"],
		["a write in the callbacks of setTimeout, subscribe and effect", "deferredWrite"],
		["the set of a Map", "mapWrite"],
		["a write behind another call", "indirect"],
		["an async method", "load"]
	])("gives null for %s", (_name, member) => {
		expect.assertions(1);

		expect(writeOf(member)).toBeNull();
	});
});
