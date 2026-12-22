import { describe, expect, it } from "vitest";

import type { ModuleEntry } from "../model/module-entry";
import type { TokenIdentity } from "../model/token-identity";
import { plainEntry } from "../testing/plain-entry";
import { readProbes } from "../testing/read-probes";
import { callEntry } from "./call-entry";

const IMPORTS = [
	'import { forwardRef } from "@nestjs/common";',
	'import { ConfigModule } from "@nestjs/config";',
	'import * as typeorm from "@nestjs/typeorm";'
];

const CONFIG_MODULE: TokenIdentity = { kind: "import", name: "ConfigModule", source: "@nestjs/config" };

/** The entry of the call assigned to `probe`, reduced to the model. */
function entry(call: string): ModuleEntry | undefined {
	const [found] = readProbes([...IMPORTS, `probe = ${call};`], (sourceCode, expression) => {
		if (expression.type !== "CallExpression") {
			throw new Error("callEntry reads a call");
		}

		return plainEntry(callEntry(sourceCode, expression));
	});

	return found;
}

describe(callEntry, () => {
	describe("when a method is called on a class of known identity", () => {
		it("reads a dynamic module call on an imported class", () => {
			expect.assertions(1);

			expect(entry("ConfigModule.forRoot({ isGlobal: true })")).toStrictEqual({
				kind: "dynamic-module",
				method: "forRoot",
				token: CONFIG_MODULE
			});
		});

		it("reads a dynamic module call on a member of a namespace import", () => {
			expect.assertions(1);

			expect(entry("typeorm.TypeOrmModule.forFeature([User])")).toStrictEqual({
				kind: "dynamic-module",
				method: "forFeature",
				token: { kind: "import", name: "TypeOrmModule", source: "@nestjs/typeorm" }
			});
		});
	});

	describe("when the call is a forward reference", () => {
		it("reads it as the class it returns", () => {
			expect.assertions(1);

			expect(entry("forwardRef(() => ConfigModule)")).toStrictEqual({
				kind: "forward-reference",
				token: CONFIG_MODULE
			});
		});

		it("is unknown for a class that cannot be identified", () => {
			expect.assertions(1);

			expect(entry("forwardRef(() => modules.Orders)")).toStrictEqual({ kind: "unknown" });
		});
	});

	describe("when the call is anything else", () => {
		it.each([
			["a function call", "createProvider()"],
			["a method of an unknown object", "registry.forRoot()"],
			["a computed method", 'ConfigModule["forRoot"]()'],
			["a method of a string", '"users".concat("-module")'],
			["a method of a call result", "ConfigModule.forRoot().then(build)"]
		])("is unknown for %s", (_, call) => {
			expect.assertions(1);

			expect(entry(call)).toStrictEqual({ kind: "unknown" });
		});
	});
});
