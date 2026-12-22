import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../../../module-metadata";
import { instantiationText } from "./instantiation-text";

const MAIL_MODULE: TokenIdentity = { file: "/app/mail.module.ts", kind: "declaration", name: "MailModule", start: 13 };

describe(instantiationText, () => {
	describe("when a module instantiates the class", () => {
		it.each(["providers", "useClass"] as const)("says the module provides a class named in %s", (role) => {
			expect.assertions(1);

			expect(instantiationText({ kind: "module", module: MAIL_MODULE, role })).toBe(
				"is provided by `MailModule`"
			);
		});

		it("says the class is a controller of the module", () => {
			expect.assertions(1);

			expect(instantiationText({ kind: "module", module: MAIL_MODULE, role: "controllers" })).toBe(
				"is a controller of `MailModule`"
			);
		});
	});

	describe("when an enhancer decorator names the class", () => {
		it("names the decorator and the class it decorates", () => {
			expect.assertions(1);

			const host: TokenIdentity = {
				file: "/app/mail.controller.ts",
				kind: "declaration",
				name: "MailController",
				start: 13
			};

			expect(instantiationText({ decorator: "UseGuards", host, kind: "enhancer" })).toBe(
				"is applied with `@UseGuards()` on `MailController`"
			);
		});
	});
});
