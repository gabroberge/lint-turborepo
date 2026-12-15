import { describe, expect, it } from "vitest";

import type { UserError } from "../error";
import { replacePlaceholders } from "./replace-placeholders";

describe(replacePlaceholders, () => {
	it("replaces every occurrence of each placeholder", () => {
		expect.assertions(1);

		expect(replacePlaceholders("<domain>:<type>:<domain>", { domain: "billing", type: "data" }, "/root/src")).toBe(
			"billing:data:billing"
		);
	});

	it("rejects a placeholder nothing captured", () => {
		expect.assertions(1);

		expect(() => replacePlaceholders("domain:<name>", {}, "/root/src")).toThrow(
			expect.objectContaining({ code: "SH-006" }) as UserError
		);
	});
});
