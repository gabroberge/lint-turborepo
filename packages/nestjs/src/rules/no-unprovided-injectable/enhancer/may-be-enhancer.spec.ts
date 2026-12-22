import ts from "typescript";
import { describe, expect, it } from "vitest";

import { readerOf } from "../../../testing/reader-of";
import { typedCode } from "../../../testing/typed-code";
import { mayBeEnhancer } from "./may-be-enhancer";

const source = typedCode(
	"import type {",
	"	CanActivate,",
	"	ExceptionFilter,",
	"	NestInterceptor,",
	"	NestMiddleware,",
	"	OnModuleInit,",
	"	PipeTransform,",
	"	WsExceptionFilter",
	'} from "@nestjs/common";',
	'import * as nest from "@nestjs/common";',
	'import { ValidationPipe } from "@nestjs/common";',
	'import type { Program } from "typescript";',
	'import { PassportStrategy } from "@nestjs/passport";',
	'import type { Missing } from "./missing";',
	"declare const Strategy: unknown;",
	"declare function Mixin(): new () => object;",
	"interface CanActivate2 { canActivate(): boolean }",
	"interface RolesCheck extends CanActivate { roles: string[] }",
	"type Guard = CanActivate;",
	"abstract class BaseGuard implements CanActivate { abstract canActivate(): boolean }",
	"class Plain {}",
	"export abstract class Guard1 implements CanActivate { abstract canActivate(): boolean }",
	"export abstract class Pipe1 implements PipeTransform { abstract transform(): unknown }",
	"export abstract class Interceptor1 implements NestInterceptor { abstract intercept(): never }",
	"export abstract class Filter1 implements ExceptionFilter { abstract catch(): void }",
	"export abstract class Filter2 implements WsExceptionFilter { abstract catch(): void }",
	"export abstract class Middleware1 implements NestMiddleware { abstract use(): void }",
	"export abstract class Qualified implements nest.CanActivate { abstract canActivate(): boolean }",
	"export abstract class ThroughInterface implements RolesCheck { roles = []; abstract canActivate(): boolean }",
	"export abstract class ThroughBase extends BaseGuard {}",
	"export class Strategy1 extends PassportStrategy(Strategy) {}",
	"export class Mixed extends Mixin() {}",
	"export class PackageClass extends ValidationPipe {}",
	"export abstract class PackageInterface implements Program {}",
	"export abstract class Aliased implements Guard { abstract canActivate(): boolean }",
	"export abstract class Unresolved implements Missing {}",
	"export class Service {}",
	"export class Lifecycle implements OnModuleInit { onModuleInit(): void {} }",
	"export class Homonym implements CanActivate2 { canActivate(): boolean { return true; } }",
	"export class Subclass extends Plain {}",
	"export abstract class Listed implements Iterable<string> { abstract [Symbol.iterator](): Iterator<string> }"
);
const reader = readerOf(source);

/** Whether the class `name` of the source may be an enhancer. */
function enhancer(name: string): boolean {
	const declaration = source.declarationOf(name);
	if (!ts.isClassDeclaration(declaration)) {
		throw new Error(`${name} is not a class`);
	}

	return mayBeEnhancer(reader, declaration);
}

describe(mayBeEnhancer, { timeout: 60_000 }, () => {
	describe("a class that implements an enhancer interface of @nestjs/common", () => {
		it.each(["Guard1", "Pipe1", "Interceptor1", "Filter1", "Filter2", "Middleware1", "Qualified"])(
			"may be an enhancer: %s",
			(name) => {
				expect.assertions(1);

				expect(enhancer(name)).toBe(true);
			}
		);

		it.each([
			["an interface of the project that extends one", "ThroughInterface"],
			["a class of the project that implements one", "ThroughBase"]
		])("may be an enhancer through %s", (_, name) => {
			expect.assertions(1);

			expect(enhancer(name)).toBe(true);
		});
	});

	describe("a class whose inheritance cannot be read to the end", () => {
		it.each([
			["a base that PassportStrategy() returns", "Strategy1"],
			["a base that another call returns", "Mixed"],
			["a base class of a package", "PackageClass"],
			["an interface of another package", "PackageInterface"],
			["a type alias", "Aliased"],
			["a name the program does not resolve", "Unresolved"]
		])("may be an enhancer with %s", (_, name) => {
			expect.assertions(1);

			expect(enhancer(name)).toBe(true);
		});
	});

	describe("a class that inherits no enhancer", () => {
		it.each([
			["a class that extends and implements nothing", "Service"],
			["another interface of @nestjs/common", "Lifecycle"],
			["an interface of the project with the method of a guard", "Homonym"],
			["a plain class of the project", "Subclass"],
			["an interface of the default library", "Listed"]
		])("is no enhancer with %s", (_, name) => {
			expect.assertions(1);

			expect(enhancer(name)).toBe(false);
		});
	});
});
