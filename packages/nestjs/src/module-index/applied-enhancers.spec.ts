import ts from "typescript";
import { describe, expect, it } from "vitest";

import { readerOf } from "../testing/reader-of";
import { tokenName } from "../testing/token-name";
import { typedCode } from "../testing/typed-code";
import { appliedEnhancers } from "./applied-enhancers";

const source = typedCode(
	'import { UseFilters, UseGuards, UseInterceptors, UsePipes, ValidationPipe } from "@nestjs/common";',
	'import * as nest from "@nestjs/common";',
	'import { UseGuards as UseOtherGuards } from "./decorators";',
	"class RolesGuard {}",
	"class AuditGuard {}",
	"class TimingInterceptor {}",
	"class TrimPipe {}",
	"class HttpFilter {}",
	"const guards = [RolesGuard];",
	"declare function guardFor(role: string): typeof RolesGuard;",
	"@UseGuards(RolesGuard, AuditGuard)",
	"@nest.UseFilters(HttpFilter)",
	"export class EveryDecorator {",
	"	@UseInterceptors(TimingInterceptor)",
	"	@UsePipes(TrimPipe as never)",
	"	find(): void {}",
	"}",
	"@UseGuards(new RolesGuard(), guardFor('admin'), ...guards)",
	"@UsePipes(ValidationPipe)",
	"@UseFilters()",
	"export class NothingNamed {}",
	"@UseOtherGuards(RolesGuard)",
	"export class OtherDecorator {",
	"	@UseGuards(RolesGuard)",
	"	find(): void {}",
	"	@UseGuards(AuditGuard)",
	"	label = 1;",
	"}"
);
const reader = readerOf(source);

/** The enhancers of the class `name` of the source, as `decorator: class`. */
function enhancers(name: string): string[] {
	const declaration = source.declarationOf(name);
	if (!ts.isClassDeclaration(declaration)) {
		throw new Error(`${name} is not a class`);
	}

	return appliedEnhancers(reader, declaration).map(
		(enhancer) => `${enhancer.decorator}: ${tokenName(enhancer.token)}`
	);
}

describe(appliedEnhancers, () => {
	describe("when enhancer decorators name classes of the project", () => {
		it("gives each class with its decorator, on the class then on its methods", () => {
			expect.assertions(1);

			expect(enhancers("EveryDecorator")).toStrictEqual([
				"UseGuards: RolesGuard",
				"UseGuards: AuditGuard",
				"UseFilters: HttpFilter",
				"UseInterceptors: TimingInterceptor",
				"UsePipes: TrimPipe"
			]);
		});
	});

	describe("when the arguments are instances, calls, spreads or classes of a package", () => {
		it("gives nothing", () => {
			expect.assertions(1);

			expect(enhancers("NothingNamed")).toStrictEqual([]);
		});
	});

	describe("when the decorator is not one of @nestjs/common, or decorates a property", () => {
		it("gives the enhancers of its methods alone", () => {
			expect.assertions(1);

			expect(enhancers("OtherDecorator")).toStrictEqual(["UseGuards: RolesGuard"]);
		});
	});
});
