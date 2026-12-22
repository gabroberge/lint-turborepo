import type { PoorStringKind } from "@gabroberge/typescript-ast";
import { describe, expect, it } from "vitest";

import { reportedKinds } from "./reported-kinds";

const KINDS = new Set<PoorStringKind>(["function", "nullish", "object"]);

describe(reportedKinds, () => {
	it("leaves out the nullish values of an interpolation", () => {
		expect.assertions(1);

		expect([...reportedKinds(KINDS, "interpolation")]).toStrictEqual(["function", "object"]);
	});

	it("keeps each kind of a template literal", () => {
		expect.assertions(1);

		expect([...reportedKinds(KINDS, "template literal")]).toStrictEqual(["function", "nullish", "object"]);
	});
});
