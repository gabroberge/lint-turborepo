import { describe, expect, it } from "vitest";

import type { TraceSummary } from "../testing/trace-summary";
import { traceSummary } from "../testing/trace-summary";
import { typedCallsNamed } from "../testing/typed-calls-named";
import { typedFile } from "../testing/typed-file";
import { functionTrace } from "./function-trace";

const CODE = [
	"function setup(options: object, app: App): void {",
	"	if (options === null) {",
	"		return;",
	"	}",
	"	app.enableShutdownHooks();",
	"}",
	"function destructuring({ server }: App): void {}",
	"declare function ambient(app: App): void;",
	"setup();",
	"destructuring();",
	"ambient();"
];

/** The summary of what the function called as `name()` in the code does with its parameter at `index`, or `null`. */
function traceOf(name: string, index: number): TraceSummary | null {
	const { reader, sourceFile } = typedFile(...CODE);
	const [call] = typedCallsNamed(sourceFile, name);
	if (call === undefined) {
		throw new Error(`traceOf: the code does not call ${name}()`);
	}

	const trace = functionTrace(reader, call.expression, index);
	if (trace === null) {
		return null;
	}

	return traceSummary(trace);
}

describe(functionTrace, () => {
	describe("when the name refers to a function of the project with a plain parameter", () => {
		it("traces the parameter, each reach being relative to the function", () => {
			expect.assertions(1);

			expect(traceOf("setup", 1)).toStrictEqual({
				calls: ["enableShutdownHooks: after-exit"],
				closures: [],
				escaped: false,
				handoffs: []
			});
		});
	});

	describe("when the function or its parameter cannot be read", () => {
		it.each([
			["a function without a body", "ambient", 0],
			["a destructured parameter", "destructuring", 0],
			["a missing parameter", "setup", 2]
		])("gives null for %s", (_, name, index) => {
			expect.assertions(1);

			expect(traceOf(name, index)).toBeNull();
		});
	});
});
