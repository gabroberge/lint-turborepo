import { describe, expect, it } from "vitest";

import { parsedCard } from "../testing/parsed-card";
import { parseComponentFile } from "./parse-component-file";

describe(parseComponentFile, { timeout: 30_000 }, () => {
	const { card, program, services } = parsedCard();

	it("parses the component file from disk", () => {
		expect.assertions(1);

		expect(program.body.map((statement) => statement.type)).toStrictEqual([
			"ImportDeclaration",
			"ExportNamedDeclaration"
		]);
	});

	it("types it", () => {
		expect.assertions(1);

		expect(services.checker.typeToString(services.checker.getTypeAtLocation(services.tsNode(card)))).toBe("Card");
	});
});
