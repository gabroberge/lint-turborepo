import { describe, expect, it } from "vitest";

import type { Cause } from "./cause";
import { causeText } from "./cause-text";

const CAUSES: [string, Cause, string][] = [
	[
		"a type alias",
		{ aliased: "UsersService", kind: "alias", name: "Users" },
		"`Users` is a type alias, and TypeScript does not emit the class behind an alias"
	],
	[
		"an interface",
		{ kind: "interface", name: "UsersPort" },
		"`UsersPort` is an interface and does not exist at runtime"
	],
	["a missing annotation", { kind: "missing" }, "The type is missing"],
	["a type that is not a class", { kind: "not-class", type: "number" }, "`number` is not a class"]
];

describe(causeText, () => {
	describe("the clause of each cause", () => {
		it.each(CAUSES)("says what the annotation is for %s", (_, cause, text) => {
			expect.assertions(1);

			expect(causeText(cause)).toBe(text);
		});
	});
});
