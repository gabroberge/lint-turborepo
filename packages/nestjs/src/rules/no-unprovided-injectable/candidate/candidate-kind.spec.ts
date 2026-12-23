import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { CandidateKind } from "./candidate-kind";
import { candidateKind } from "./candidate-kind";

const COMMON = 'import { Controller, Injectable, Module } from "@nestjs/common";';

/** The kind of each class declaration of `code`, in source order. */
function kinds(...code: string[]): (CandidateKind | null)[] {
	return visitCode<CandidateKind | null>(lines(...code), "reports.service.ts", (context, collect) => ({
		ClassDeclaration(node) {
			collect(candidateKind(context.sourceCode, node));
		}
	}));
}

describe(candidateKind, () => {
	describe("a class declaration a module registers in providers", () => {
		it.each([
			["Injectable", "@nestjs/common"],
			["Resolver", "@nestjs/graphql"],
			["WebSocketGateway", "@nestjs/websockets"]
		])("is a provider under %s of %s", (name, source) => {
			expect.assertions(1);

			const code = [`import { ${name} } from "${source}";`, `@${name}()`, "export class Reports {}"];

			expect(kinds(...code)).toStrictEqual(["provider"]);
		});

		it("is a provider under an alias and under a namespace", () => {
			expect.assertions(1);

			const found = kinds(
				'import { Injectable as Service } from "@nestjs/common";',
				'import * as nest from "@nestjs/common";',
				"@Service()",
				"class Reports {}",
				"@nest.Injectable()",
				"class Exports {}"
			);

			expect(found).toStrictEqual(["provider", "provider"]);
		});
	});

	describe("a class declaration under @Controller()", () => {
		it("is a controller, with @Injectable() beside it or not", () => {
			expect.assertions(1);

			const found = kinds(
				COMMON,
				'@Controller("reports")',
				"export class ReportsController {}",
				"@Injectable()",
				"@Controller()",
				"export class ExportsController {}"
			);

			expect(found).toStrictEqual(["controller", "controller"]);
		});
	});

	describe("a class that is not to be registered", () => {
		it.each([
			["a class without a decorator", ["export class Reports {}"]],
			["a module", [COMMON, "@Module({})", "export class Reports {}"]],
			["an abstract class", [COMMON, "@Injectable()", "export abstract class Reports {}"]],
			["the default export of the file", [COMMON, "@Injectable()", "export default class Reports {}"]],
			[
				"a decorator of another package",
				['import { Injectable } from "@angular/core";', "@Injectable()", "class Reports {}"]
			],
			[
				"a resolver of another NestJS package",
				['import { Resolver } from "@nestjs/common";', "@Resolver()", "class Reports {}"]
			],
			[
				"a local decorator of the same name",
				["const Injectable = () => () => undefined;", "@Injectable()", "class Reports {}"]
			]
		])("gives null for %s", (_, code) => {
			expect.assertions(1);

			expect(kinds(...code)).toStrictEqual([null]);
		});
	});
});
