import { describe, expect, it } from "vitest";

import type { UserError } from "../error";
import { tagsFromConfig } from "./tags-from-config";

describe(tagsFromConfig, () => {
	const modules = {
		"libs/<lib>": "lib:<lib>",
		"src/<domain>": {
			"/^feat-(.+)$/": ["domain:<domain>", "type:feature"],
			data: "domain:<domain>"
		},
		"src/<domain>/ui": "ui:<domain>"
	};

	it("returns the tags of the first entry matching the whole path", () => {
		expect.assertions(1);

		expect(tagsFromConfig(["libs", "dates"], modules, {}, "/root/libs/dates", [])).toStrictEqual(["lib:dates"]);
	});

	it("descends into nested entries, keeping the placeholders", () => {
		expect.assertions(1);

		expect(
			tagsFromConfig(["src", "billing", "feat-pay"], modules, {}, "/root/src/billing/feat-pay", [])
		).toStrictEqual(["domain:billing", "type:feature"]);
	});

	it("returns undefined when no entry matches", () => {
		expect.assertions(1);

		expect(tagsFromConfig(["test"], modules, {}, "/root/test", [])).toBeUndefined();
	});

	it("rejects a path that ends on nested entries", () => {
		expect.assertions(1);

		expect(() => tagsFromConfig(["src", "billing"], modules, {}, "/root/src/billing", [])).toThrow(
			expect.objectContaining({ code: "SH-004" }) as UserError
		);
	});
});
