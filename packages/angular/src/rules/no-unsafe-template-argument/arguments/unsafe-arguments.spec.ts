import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { unsafeArguments } from "./unsafe-arguments";

/** The text of the unsafe arguments of the template of the fixture component, with the type of the parameter. */
function argumentsIn(template: string): string[][] {
	const { code, context } = inlineContext(template);

	return unsafeArguments(context).map((argument) => [
		code.slice(argument.span.start, argument.span.end),
		argument.parameter
	]);
}

describe(unsafeArguments, { timeout: 60_000 }, () => {
	it("gives each argument with the type of its parameter", () => {
		expect.assertions(1);

		expect(argumentsIn("{{ both(payload.a, payload.b) }}")).toStrictEqual([
			["payload.a", "number"],
			["payload.b", "string"]
		]);
	});

	it("gives the value of a pipe before its arguments", () => {
		expect.assertions(1);

		expect(argumentsIn("{{ payload.a | money: payload.b }}")).toStrictEqual([
			["payload.a", "number"],
			["payload.b", "string"]
		]);
	});

	it("gives the arguments before a spread only", () => {
		expect.assertions(1);

		expect(argumentsIn("{{ each(payload.a, ...payload.b, payload.c) }}")).toStrictEqual([["payload.a", "number"]]);
	});

	it("gives nothing for a callee typed any or for parameters that accept anything", () => {
		expect.assertions(1);

		expect(
			argumentsIn("{{ legacy(payload) }} {{ log(payload) }} {{ anything(payload) }} {{ loose(payload) }}")
		).toStrictEqual([]);
	});

	it("gives nothing for an argument that is typed or cast", () => {
		expect.assertions(1);

		expect(argumentsIn("{{ select(id) }} {{ select($any(payload)) }}")).toStrictEqual([]);
	});
});
