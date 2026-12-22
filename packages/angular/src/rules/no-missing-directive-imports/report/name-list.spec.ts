import { describe, expect, it } from "vitest";

import { nameList } from "./name-list";

describe(nameList, () => {
	it.each([
		["one name", ["Tip"], "`Tip`"],
		["two names", ["Tip", "Hint"], "`Tip` and `Hint`"],
		["more names", ["Tip", "Hint", "Note"], "`Tip`, `Hint` and `Note`"],
		["no name", [], ""]
	])("lists %s", (_name, names, list) => {
		expect.assertions(1);

		expect(nameList(names)).toBe(list);
	});
});
