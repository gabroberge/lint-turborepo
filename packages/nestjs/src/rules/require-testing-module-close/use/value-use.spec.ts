import { lines, visitCode } from "@gabroberge/oxlint-testing";
import type { SourceCode } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import type { ValueUse } from "./value-use";
import { valueUse } from "./value-use";

const CLOSING_NAMES = new Set(["close", "shutdown"]);

/** A use as text: its kind, with the call that closes or derives, or the variable that stores. */
function summary(sourceCode: SourceCode, use: ValueUse): string {
	if (use.kind === "stored") {
		return `stored in ${use.variable.name}`;
	}

	if (use.kind === "closed" || use.kind === "derived") {
		return `${use.kind} by ${sourceCode.getText(use.call)}`;
	}

	return use.kind;
}

/** The use of each `moduleRef` of `code`, in source order, when `close` and `shutdown` are the closing names. */
function uses(...code: string[]): string[] {
	return visitCode<string>(lines(...code), "users.service.spec.ts", (context, collect) => ({
		Identifier(node) {
			if (node.name === "moduleRef") {
				collect(summary(context.sourceCode, valueUse(context.sourceCode, node, CLOSING_NAMES)));
			}
		}
	}));
}

describe(valueUse, () => {
	describe("when a closing method is called on the value", () => {
		it.each([
			["close()", "moduleRef.close();", "moduleRef.close()"],
			["an awaited close()", "await moduleRef.close();", "moduleRef.close()"],
			["an optional close()", "moduleRef?.close();", "moduleRef?.close()"],
			["close() on the awaited value", "(await moduleRef).close();", "(await moduleRef).close()"],
			["close() under a non-null assertion", "moduleRef!.close();", "moduleRef!.close()"],
			["a method with a closing name", "moduleRef.shutdown();", "moduleRef.shutdown()"]
		])("returns closed for %s", (_, code, call) => {
			expect.assertions(1);

			expect(uses(code)).toStrictEqual([`closed by ${call}`]);
		});
	});

	describe("when the value is an argument of a call with a closing name", () => {
		it.each([
			["a function", "await shutdown(moduleRef);", "shutdown(moduleRef)"],
			["a method", "helpers.close(await moduleRef);", "helpers.close(await moduleRef)"]
		])("returns closed for %s", (_, code, call) => {
			expect.assertions(1);

			expect(uses(code)).toStrictEqual([`closed by ${call}`]);
		});
	});

	describe("when a call on the value gives its application", () => {
		it.each([
			["createNestApplication()", "moduleRef.createNestApplication()"],
			["createNestMicroservice()", "moduleRef.createNestMicroservice({ transport })"],
			["init()", "moduleRef.init()"]
		])("returns derived for %s", (_, call) => {
			expect.assertions(1);

			expect(uses(`await ${call};`)).toStrictEqual([`derived by ${call}`]);
		});
	});

	describe("when the value is bound to a name", () => {
		it.each([
			["a declaration", ["const app = moduleRef;"]],
			["a declaration of the awaited value", ["const app = await moduleRef;"]],
			["a declaration under a type assertion", ["const app = moduleRef as INestApplication;"]],
			["an assignment", ["let app;", "app = moduleRef;"]],
			[
				"an assignment from a nested function",
				["let app;", "beforeEach(async () => {", "\tapp = await moduleRef;", "});"]
			]
		])("returns stored for %s", (_, code) => {
			expect.assertions(1);

			expect(uses(...code)).toStrictEqual(["stored in app"]);
		});
	});

	describe("when the value is only read", () => {
		it.each([
			["a statement", "moduleRef;"],
			["an awaited statement", "await moduleRef;"],
			["another method", "moduleRef.get(UsersService);"],
			["a closing method that is not called", "moduleRef.close;"],
			["a computed method", "moduleRef[method]();"]
		])("returns none for %s", (_, code) => {
			expect.assertions(1);

			expect(uses(code)).toStrictEqual(["none"]);
		});
	});

	describe("when the value leaves the reach of the analysis", () => {
		it.each([
			["a return", ["function create() {", "\treturn moduleRef;", "}"]],
			["the body of an arrow function", ["const create = () => moduleRef;"]],
			["an argument of another function", ["configure(moduleRef);"]],
			["an argument of a constructor", ["new Harness(moduleRef);"]],
			["a promise method", ["moduleRef.then(configure);"]],
			["a destructuring declaration", ["const { get } = moduleRef;"]],
			["an assignment to a property", ["context.held = moduleRef;"]],
			["an assignment to an undeclared name", ["held = moduleRef;"]],
			["a property of an object", ["const context = { held: moduleRef };"]],
			["an element of an array", ["const held = [moduleRef];"]],
			["a condition", ["if (moduleRef) {", "}"]],
			["a call of the value", ["moduleRef();"]]
		])("returns released for %s", (_, code) => {
			expect.assertions(1);

			expect(uses(...code)).toStrictEqual(["released"]);
		});
	});
});
