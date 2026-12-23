import { nonComputedMemberName } from "@gabroberge/oxlint-estree";
import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { receiverName } from "./receiver-name";

/** What `receiverName` gives for each call of `listen` in `code`. */
function receivers(...code: string[]): (string | null)[] {
	return visitCode<string | null>(lines(...code), "main.ts", (_, collect) => ({
		CallExpression(node) {
			if (node.callee.type === "MemberExpression" && nonComputedMemberName(node.callee) === "listen") {
				collect(receiverName(node));
			}
		}
	}));
}

describe(receiverName, () => {
	describe("when the method is called on a variable", () => {
		it.each([
			["directly", "app.listen(3000);"],
			["once awaited", "(await app).listen(3000);"],
			["through a type assertion", "(app as NestExpressApplication).listen(3000);"]
		])("gives its name, %s", (_, statement) => {
			expect.assertions(1);

			expect(receivers(statement)).toStrictEqual(["app"]);
		});
	});

	describe("when the method is called on anything else", () => {
		it.each([
			["the call that creates the application", "(await NestFactory.create(AppModule)).listen(3000);"],
			["a property", "this.app.listen(3000);"]
		])("gives null for %s", (_, statement) => {
			expect.assertions(1);

			expect(receivers(statement)).toStrictEqual([null]);
		});
	});
});
