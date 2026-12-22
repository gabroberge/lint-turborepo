import { describe, expect, it } from "vitest";

import { templateApiUses } from "../template/template-api-uses";
import { inlineUses } from "../testing/inline-uses";
import { deprecatedPipes } from "./deprecated-pipes";

function pipes(template: string): ReturnType<typeof inlineUses> {
	return inlineUses(template, (context) =>
		templateApiUses(context.nodes).pipes.flatMap((pipe) => deprecatedPipes(context, pipe))
	);
}

describe(deprecatedPipes, { timeout: 60_000 }, () => {
	it("gives a pipe whose class is deprecated", () => {
		expect.assertions(1);

		expect(pipes("{{ count | old }}")).toStrictEqual([["The pipe `old`", "Use the `label` pipe instead.", "old"]]);
	});

	it("gives a pipe whose `transform` method is deprecated", () => {
		expect.assertions(1);

		expect(pipes("{{ count | legacyFormat }}")).toStrictEqual([["The pipe `legacyFormat`", null, "legacyFormat"]]);
	});

	it("gives nothing for a pipe with only some deprecated overloads of `transform`", () => {
		expect.assertions(1);

		expect(pipes("{{ count | format }}")).toStrictEqual([]);
	});

	it("gives nothing for a pipe that is not deprecated", () => {
		expect.assertions(1);

		expect(pipes("{{ count | label }}")).toStrictEqual([]);
	});

	it("gives nothing for a pipe that resolves to nothing", () => {
		expect.assertions(1);

		expect(pipes("{{ count | missing }}")).toStrictEqual([]);
	});
});
