import { describe, expect, it } from "vitest";

import type { DependencyCheckContext } from "../config";
import type { UserError } from "../error";
import { isDependencyAllowed } from "./is-dependency-allowed";

describe(isDependencyAllowed, () => {
	const context: DependencyCheckContext = {
		fromFilePath: "/root/src/a/main.ts",
		fromModulePath: "/root/src/a",
		toFilePath: "/root/src/b",
		toModulePath: "/root/src/b"
	};

	it("allows a dependency one matcher accepts for one of the imported tags", () => {
		expect.assertions(1);

		expect(isDependencyAllowed("feature", ["ui", "shared"], { feature: ["data", "shared"] }, context)).toBe(true);
	});

	it("consults every rule key matching the tag", () => {
		expect.assertions(1);

		expect(isDependencyAllowed("domain:billing", ["shared"], { "*": "shared", "domain:*": [] }, context)).toBe(
			true
		);
	});

	it("forbids a dependency no matcher accepts", () => {
		expect.assertions(1);

		expect(isDependencyAllowed("feature", ["ui"], { feature: "data" }, context)).toBe(false);
	});

	it("rejects a tag that no rule key matches", () => {
		expect.assertions(1);

		expect(() => isDependencyAllowed("feature", ["ui"], { data: "*" }, context)).toThrow(
			expect.objectContaining({ code: "SH-002" }) as UserError
		);
	});
});
