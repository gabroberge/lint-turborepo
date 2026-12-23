import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { calleeText } from "../testing/callee-text";
import { calleeIdentityOf } from "./callee-identity-of";

/** The identity of the callee of each call of `code`, as text, in source order. */
function callees(...code: string[]): string[] {
	return visitCode<string>(lines(...code), "main.ts", (context, collect) => ({
		CallExpression(node) {
			collect(calleeText(calleeIdentityOf(context.sourceCode, node.callee)));
		}
	}));
}

describe(calleeIdentityOf, () => {
	describe("when no declaration of the file binds the name", () => {
		it("gives a global with the members read on it", () => {
			expect.assertions(1);

			expect(callees('process.on("SIGTERM", stop);', "stop();")).toStrictEqual(["process.on", "stop"]);
		});

		it("reads through transparent wrappers", () => {
			expect.assertions(1);

			expect(callees('(process as NodeJS.Process).once!("SIGTERM", stop);')).toStrictEqual(["process.once"]);
		});
	});

	describe("when the name is a value import", () => {
		it.each([
			[
				"a named import",
				'import { SwaggerModule } from "@nestjs/swagger";',
				"SwaggerModule.setup(app);",
				"@nestjs/swagger#SwaggerModule.setup"
			],
			[
				"an aliased import, under its exported name",
				'import { SwaggerModule as Docs } from "@nestjs/swagger";',
				"Docs.setup(app);",
				"@nestjs/swagger#SwaggerModule.setup"
			],
			["a default import", 'import Docs from "swagger";', "Docs.setup(app);", "swagger#default.setup"],
			[
				"a namespace import, whose first member is the name",
				'import * as docs from "@nestjs/swagger";',
				"docs.SwaggerModule.setup(app);",
				"@nestjs/swagger#SwaggerModule.setup"
			]
		])("gives the import for %s", (_, declaration, call, expected) => {
			expect.assertions(1);

			expect(callees(declaration, call)).toStrictEqual([expected]);
		});

		it("gives an imported function without member", () => {
			expect.assertions(1);

			expect(callees('import { setup } from "./setup";', "setup(app);")).toStrictEqual(["./setup#setup"]);
		});
	});

	describe("when what is called cannot be named", () => {
		it.each([
			["a function the file declares", "function setup(): void {}", "setup();"],
			["a member of a local value", "const tools = { setup(): void {} };", "tools.setup();"],
			["a type-only import", 'import type { Tools } from "./tools";', "Tools.setup();"],
			["a namespace import called itself", 'import * as tools from "./tools";', "tools();"],
			["a computed member", "", 'process["on"]();'],
			["the result of a call", "", "build().setup();"]
		])("gives unknown for %s", (_, declaration, call) => {
			expect.assertions(1);

			expect(callees(declaration, call).at(0)).toBe("?");
		});
	});
});
