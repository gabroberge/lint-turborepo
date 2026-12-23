import type { FunctionNode } from "@gabroberge/oxlint-estree";
import { lines, visitCode } from "@gabroberge/oxlint-testing";
import type { Context } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { calleeText } from "../testing/callee-text";
import { reachText } from "../testing/reach-text";
import { registrationsOf } from "./registrations-of";

/**
 * The registrations of each function of `code`, relative to the top of the
 * file, as `callee(arguments): reach`, an argument that is no constant
 * string being `?`.
 */
function registrations(...code: string[]): string[][] {
	return visitCode<string[]>(lines(...code), "main.ts", (context, collect) => {
		const visit = (node: FunctionNode): void => {
			collect(registrationTexts(context, node));
		};

		return { ArrowFunctionExpression: visit, FunctionDeclaration: visit, FunctionExpression: visit };
	});
}

function registrationTexts(context: Context, fn: FunctionNode): string[] {
	return registrationsOf(context.sourceCode, context.sourceCode.ast, fn).map((registration) => {
		const written = registration.arguments.map((argument) => argument ?? "?").join(", ");

		return `${calleeText(registration.callee)}(${written}): ${reachText(registration.reach)}`;
	});
}

describe(registrationsOf, () => {
	describe("when the function is written in place as an argument", () => {
		it("gives the call with its callee and its constant arguments", () => {
			expect.assertions(1);

			expect(registrations('process.on("SIGTERM", () => {});')).toStrictEqual([
				["process.on(SIGTERM, ?): always"]
			]);
		});

		it("reads a constant the file declares", () => {
			expect.assertions(1);

			const found = registrations('const SIGNAL = "SIGINT";', "process.once(SIGNAL, function () {});");

			expect(found).toStrictEqual([["process.once(SIGINT, ?): always"]]);
		});

		it("gives the reach of the call", () => {
			expect.assertions(1);

			expect(registrations('if (ready) { process.on("SIGTERM", () => {}); }')).toStrictEqual([
				["process.on(SIGTERM, ?): conditional"]
			]);
		});
	});

	describe("when the function is registered by its name", () => {
		it("gives each call that receives a declared function", () => {
			expect.assertions(1);

			const found = registrations(
				"function stop() {}",
				'process.on("SIGTERM", stop);',
				'process.on("SIGINT", stop);',
				"stop();"
			);

			expect(found).toStrictEqual([["process.on(SIGTERM, ?): always", "process.on(SIGINT, ?): always"]]);
		});

		it("gives each call that receives the const a function initializes", () => {
			expect.assertions(1);

			const found = registrations("const stop = () => {};", 'emitter.once("SIGTERM", stop);');

			expect(found).toStrictEqual([["emitter.once(SIGTERM, ?): always"]]);
		});
	});

	describe("when no call of the anchored code receives the function", () => {
		it.each([
			["a function that is only called", ["function stop() {}", "stop();"]],
			["a function stored in a property", ["const handlers = { stop: () => {} };"]],
			[
				"a function registered inside another function",
				["function stop() {}", "function main() { process.on('SIGTERM', stop); }"]
			]
		])("gives nothing for %s", (_, code) => {
			expect.assertions(1);

			expect(registrations(...code).at(0)).toStrictEqual([]);
		});
	});
});
