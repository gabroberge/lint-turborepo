import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { HandlerSummary } from "../testing/handler-summary";
import { handlerSummary } from "../testing/handler-summary";
import type { RouteVersion } from "../version/route-version";
import { memberHandler } from "./member-handler";

const controllerVersion: RouteVersion = { kind: "resolved", values: ["1"] };

/** The handler of each member of the class of `members`, in a controller that declares version "1". */
function handlers(...members: string[]): (HandlerSummary | null)[] {
	const code = lines(
		'import { Get, Post, Version } from "@nestjs/common";',
		"class UsersController {",
		...members.map((member) => `\t${member}`),
		"}"
	);

	return visitCode<HandlerSummary | null>(code, "users.controller.ts", (context, collect) => ({
		ClassBody(node) {
			for (const member of node.body) {
				const handler = memberHandler(context.sourceCode, member, controllerVersion);
				if (handler === null) {
					collect(null);
				} else {
					collect(handlerSummary(context.sourceCode, handler));
				}
			}
		}
	}));
}

describe(memberHandler, () => {
	describe("when the member is an instance method with an HTTP method decorator", () => {
		it("returns its routes with the version of the controller", () => {
			expect.assertions(1);

			expect(handlers('@Get("active") @Post() handle() {}')).toStrictEqual([
				{
					name: "handle",
					routes: [
						{ method: "GET", paths: ["active"] },
						{ method: "POST", paths: [""] }
					],
					version: controllerVersion
				}
			]);
		});

		it("returns its own version", () => {
			expect.assertions(1);

			expect(handlers('@Version("2") @Get() handle() {}')).toStrictEqual([
				{
					name: "handle",
					routes: [{ method: "GET", paths: [""] }],
					version: { kind: "resolved", values: ["2"] }
				}
			]);
		});

		it("keeps the method node", () => {
			expect.assertions(1);

			const found = visitCode<boolean>(
				lines('import { Get } from "@nestjs/common";', "class UsersController {", "\t@Get() handle() {}", "}"),
				"users.controller.ts",
				(context, collect) => ({
					MethodDefinition(node) {
						collect(memberHandler(context.sourceCode, node, null)?.node === node);
					}
				})
			);

			expect(found).toStrictEqual([true]);
		});
	});

	describe("when the member declares no handler", () => {
		it.each([
			["a method without an HTTP method decorator", '@Version("2") handle() {}'],
			["an undecorated method", "handle() {}"],
			["a static method", "@Get() static handle() {}"],
			["a field", "@Get() handle = () => undefined;"],
			["a getter", "@Get() get handle() { return 1; }"]
		])("returns null for %s", (_, member) => {
			expect.assertions(1);

			expect(handlers(member)).toStrictEqual([null]);
		});
	});
});
