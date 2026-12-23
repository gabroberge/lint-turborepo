import { describe, expect, it } from "vitest";

import { bootstrapCode } from "../testing/bootstrap-code";
import type { TraceSummary } from "../testing/trace-summary";
import { traceSummary } from "../testing/trace-summary";
import { typedTraceValues } from "../testing/typed-trace-values";
import { tracedValue } from "./traced-value";

/** A summary with nothing in it but `parts`. */
function summary(parts: Partial<TraceSummary>): TraceSummary {
	return { calls: [], closures: [], escaped: false, handoffs: [], ...parts };
}

/** The summary of what `code` does with the value each call of `value()` gives. */
function traced(...code: string[]): TraceSummary[] {
	return typedTraceValues(code, traceSummary);
}

describe(tracedValue, () => {
	describe("when methods are called on the value", () => {
		it("gives each call with its reach, through the const that holds the value", () => {
			expect.assertions(1);

			const found = traced(
				...bootstrapCode(
					"app.enableShutdownHooks();",
					"if (ready) {",
					"	app.enableCors();",
					"}",
					"await app.listen(3000);"
				)
			);

			expect(found).toStrictEqual([
				summary({ calls: ["enableShutdownHooks: always", "enableCors: conditional", "listen: always"] })
			]);
		});

		it("traces what a call gives when its result is asked for", () => {
			expect.assertions(1);

			const found = typedTraceValues(
				bootstrapCode("app.connectMicroservice(options).enableShutdownHooks();"),
				(trace) => trace.calls.map((call) => traceSummary(call.result()))
			);

			expect(found).toStrictEqual([[summary({ calls: ["enableShutdownHooks: always"] })]]);
		});
	});

	describe("when the value is handed to a function of the project", () => {
		it("gives a handoff that reads the function with its parameter as the value", () => {
			expect.assertions(1);

			const found = typedTraceValues(
				[
					"function setup(app: App): void {",
					"	app.enableShutdownHooks();",
					"}",
					...bootstrapCode("if (ready) {", "	setup(app);", "}")
				],
				(trace) =>
					trace.handoffs.map((handoff) => [handoff.name, handoff.reach.kind, handoff.read()?.calls.length])
			);

			expect(found).toStrictEqual([[["setup", "conditional", 1]]]);
		});

		it("keys two handoffs to one function alike, and those to two functions apart", () => {
			expect.assertions(1);

			const keys = typedTraceValues(
				[
					"function setup(app: App): void {}",
					"function configure(app: App): void {}",
					...bootstrapCode("setup(app);", "setup(app);", "configure(app);")
				],
				(trace) => trace.handoffs.map((handoff) => handoff.key)
			).flat();

			expect([keys.length, new Set(keys).size, keys[0] === keys[1]]).toStrictEqual([3, 2, true]);
		});
	});

	describe("when the function the value is handed to cannot be read", () => {
		it.each([
			["a function without a body", "declare function setup(app: App): void;"],
			["a function of an installed package", 'import { createProgram as setup } from "typescript";'],
			["a destructured parameter", "function setup({ server }: App): void {}"],
			["an undeclared function", ""]
		])("escapes for %s", (_, declaration) => {
			expect.assertions(1);

			expect(traced(declaration, ...bootstrapCode("setup(app);"))).toStrictEqual([summary({ escaped: true })]);
		});
	});

	describe("when the value is stored in a let", () => {
		it("escapes, where the reader of the linted file follows the variable", () => {
			expect.assertions(1);

			const found = traced(
				"async function bootstrap() {",
				"	let app = await value();",
				"	app.listen();",
				"}"
			);

			expect(found).toStrictEqual([summary({ escaped: true })]);
		});
	});
});
