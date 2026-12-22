import { describe, expect, it } from "vitest";

import type { TokenIdentity } from "../model/token-identity";
import { readProbes } from "../testing/read-probes";
import { injectedToken } from "./injected-token";

const IMPORTS = ['import { forwardRef } from "@nestjs/common";', 'import { ConfigService } from "@nestjs/config";'];

const CONFIG_SERVICE: TokenIdentity = { kind: "import", name: "ConfigService", source: "@nestjs/config" };

interface Injected {
	text: string;
	token: TokenIdentity;
}

/** The token the right-hand side of `probe = …;` injects, with the source text of its node. */
function injected(code: string): Injected | undefined {
	const [found] = readProbes([...IMPORTS, code], (sourceCode, expression) => {
		const { node, token } = injectedToken(sourceCode, expression);

		return { text: sourceCode.getText(node), token };
	});

	return found;
}

describe(injectedToken, () => {
	describe("when the element is a token", () => {
		it("gives the identity of the token and its node", () => {
			expect.assertions(1);

			expect(injected("probe = ConfigService;")).toStrictEqual({ text: "ConfigService", token: CONFIG_SERVICE });
		});

		it("gives the identity of a forwarded token", () => {
			expect.assertions(1);

			expect(injected("probe = forwardRef(() => ConfigService);")).toStrictEqual({
				text: "forwardRef(() => ConfigService)",
				token: CONFIG_SERVICE
			});
		});

		it("gives an unknown token for one that cannot be read", () => {
			expect.assertions(1);

			expect(injected("probe = getToken(Config);")).toStrictEqual({
				text: "getToken(Config)",
				token: { kind: "unknown" }
			});
		});
	});

	describe("when the element is an optional dependency object", () => {
		it.each([
			["an optional token", "{ token: ConfigService, optional: true }"],
			["a token alone", "{ token: ConfigService }"],
			["a forwarded token", "{ token: forwardRef(() => ConfigService), optional: true }"]
		])("gives the identity of %s, on the object", (_, object) => {
			expect.assertions(1);

			expect(injected(`probe = ${object};`)).toStrictEqual({ text: object, token: CONFIG_SERVICE });
		});

		it.each([
			["a computed key", "{ [key]: ConfigService }"],
			["a spread", "{ ...dependency, token: ConfigService }"],
			["no token", "{ optional: true }"]
		])("gives an unknown token for an object with %s", (_, object) => {
			expect.assertions(1);

			expect(injected(`probe = ${object};`)).toStrictEqual({ text: object, token: { kind: "unknown" } });
		});
	});
});
