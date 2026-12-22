import { describe, expect, it } from "vitest";

import { looseFixtureDir } from "../testing/fixture-dir";
import { inlineContext } from "../testing/inline-context";
import { unnecessaryFindings } from "./unnecessary-findings";

const TEMPLATE = "@if (settings) { {{ settings?.name }} {{ settings.name ?? '' }} {{ settings === null }} }";

describe(unnecessaryFindings, { timeout: 60_000 }, () => {
	it("gives the constant conditions, optional chains, ?? and comparisons", () => {
		expect.assertions(1);

		const { context } = inlineContext(TEMPLATE);

		expect(unnecessaryFindings(context).map((finding) => finding.kind)).toStrictEqual([
			"alwaysTruthy",
			"unnecessaryOptionalChain",
			"unnecessaryNullishCoalescing",
			"constantComparison"
		]);
	});

	it("gives nothing in a project without strictNullChecks", () => {
		expect.assertions(1);

		const { context } = inlineContext(TEMPLATE, looseFixtureDir);

		expect(unnecessaryFindings(context)).toStrictEqual([]);
	});
});
