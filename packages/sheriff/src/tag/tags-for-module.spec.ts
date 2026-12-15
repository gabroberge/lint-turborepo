import { describe, expect, it } from "vitest";

import type { UserError } from "../error";
import { tagsForModule } from "./tags-for-module";

describe(tagsForModule, () => {
	const modules = { "src/<domain>": "domain:<domain>" };

	it("tags the root module root", () => {
		expect.assertions(1);

		expect(tagsForModule("/root", "/root", modules, false)).toStrictEqual(["root"]);
	});

	it("tags a module from modules", () => {
		expect.assertions(1);

		expect(tagsForModule("/root/src/billing", "/root", modules, false)).toStrictEqual(["domain:billing"]);
	});

	it("tags an untagged module noTag with autoTagging", () => {
		expect.assertions(1);

		expect(tagsForModule("/root/test", "/root", modules, true)).toStrictEqual(["noTag"]);
	});

	it("rejects an untagged module without autoTagging", () => {
		expect.assertions(1);

		expect(() => tagsForModule("/root/test", "/root", modules, false)).toThrow(
			expect.objectContaining({ code: "SH-003" }) as UserError
		);
	});
});
