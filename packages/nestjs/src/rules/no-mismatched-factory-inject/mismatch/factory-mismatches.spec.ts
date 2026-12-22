import { visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { factoryMismatches } from "./factory-mismatches";

interface Found {
	parameters: string[];
	tokens: string[];
}

/** The mismatches of a factory with `parameters` and the tokens `tokens`, as `index:text`. */
function mismatches(parameters: string, tokens: string[]): Found | undefined {
	const [found] = visitCode<Found>(`probe = (${parameters}) => null;`, "mailer.providers.ts", (context, collect) => ({
		ArrowFunctionExpression(node) {
			const result = factoryMismatches(node.params, tokens);

			collect({
				parameters: result.parameters.map(
					(parameter) => `${String(parameter.index)}:${context.sourceCode.getText(parameter.node)}`
				),
				tokens: result.tokens.map((token) => `${String(token.index)}:${token.token}`)
			});
		}
	}));

	return found;
}

describe(factoryMismatches, () => {
	describe("when the factory has more parameters than tokens", () => {
		it("returns each parameter after the last token, with its index", () => {
			expect.assertions(1);

			expect(mismatches("config, logger, clock", ["ConfigService"])).toStrictEqual({
				parameters: ["1:logger", "2:clock"],
				tokens: []
			});
		});

		it("returns every parameter without any token", () => {
			expect.assertions(1);

			expect(mismatches("config", [])).toStrictEqual({ parameters: ["0:config"], tokens: [] });
		});

		it("returns a destructured parameter", () => {
			expect.assertions(1);

			expect(mismatches("config, { level }", ["ConfigService"])).toStrictEqual({
				parameters: ["1:{ level }"],
				tokens: []
			});
		});

		it("leaves out a parameter with a default value", () => {
			expect.assertions(1);

			expect(mismatches("config, retries = 3, clock", ["ConfigService"])).toStrictEqual({
				parameters: ["2:clock"],
				tokens: []
			});
		});
	});

	describe("when the factory has fewer parameters than tokens", () => {
		it("returns each token after the last parameter, with its index", () => {
			expect.assertions(1);

			expect(mismatches("config", ["ConfigService", "Logger", "Clock"])).toStrictEqual({
				parameters: [],
				tokens: ["1:Logger", "2:Clock"]
			});
		});

		it("counts a parameter with a default value as a position", () => {
			expect.assertions(1);

			expect(mismatches("config, retries = 3", ["ConfigService", "RETRIES", "Logger"])).toStrictEqual({
				parameters: [],
				tokens: ["2:Logger"]
			});
		});
	});

	describe("when the factory has as many parameters as tokens", () => {
		it.each<[string, string, string[]]>([
			["one of each", "config", ["ConfigService"]],
			["none of either", "", []]
		])("returns nothing for %s", (_, parameters, tokens) => {
			expect.assertions(1);

			expect(mismatches(parameters, tokens)).toStrictEqual({ parameters: [], tokens: [] });
		});
	});

	describe("when the factory has a rest parameter", () => {
		it.each<[string, string, string[]]>([
			["more tokens than parameters", "...queues", ["EMAILS", "REPORTS"]],
			["no token", "...queues", []],
			["a parameter before it that has no token", "config, logger, ...queues", ["ConfigService"]]
		])("returns nothing for %s", (_, parameters, tokens) => {
			expect.assertions(1);

			expect(mismatches(parameters, tokens)).toStrictEqual({ parameters: [], tokens: [] });
		});
	});
});
