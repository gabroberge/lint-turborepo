import ts from "typescript";
import { describe, expect, it } from "vitest";

import { readerOf } from "../../../testing/reader-of";
import { typedCode } from "../../../testing/typed-code";
import { inheritedGuard } from "./inherited-guard";
import type { Presence } from "./presence";

const SOURCE = typedCode(
	'import { ConsoleLogger, Controller, UseGuards, UseInterceptors } from "@nestjs/common";',
	'import { UseGuards as Guarded } from "@nestjs/common";',
	"declare function Audited(): ClassDecorator;",
	"declare function Mixin(): new () => object;",
	"class AuthGuard {}",
	"class Logging {}",
	"@UseGuards(AuthGuard)",
	"class Secured {}",
	"@Guarded(new AuthGuard())",
	"class SecuredByAlias {}",
	"class Deep extends Secured {}",
	"@UseInterceptors(Logging)",
	"class Plain {}",
	"class DeepPlain extends Plain {}",
	"@UseGuards()",
	"class Empty {}",
	"@Audited()",
	"class Opaque {}",
	"class DeepOpaque extends Opaque {}",
	"@Controller()",
	"@UseGuards(AuthGuard)",
	"export class Alone {}",
	"@Controller()",
	"export class FromSecured extends Secured {}",
	"@Controller()",
	"export class FromAlias extends SecuredByAlias {}",
	"@Controller()",
	"export class FromDeep extends Deep {}",
	"@Controller()",
	"export class FromPlain extends DeepPlain {}",
	"@Controller()",
	"export class FromEmpty extends Empty {}",
	"@Controller()",
	"export class FromOpaque extends DeepOpaque {}",
	"@Controller()",
	"export class FromCall extends Mixin() {}",
	"@Controller()",
	"export class FromPackage extends ConsoleLogger {}"
);

/** Whether a class the controller `name` of the source extends guards its routes. */
function inherited(name: string): Presence {
	const declaration = SOURCE.declarationOf(name);
	if (!ts.isClassDeclaration(declaration)) {
		throw new Error(`${name} is not a class`);
	}

	return inheritedGuard(readerOf(SOURCE), declaration);
}

describe(inheritedGuard, { timeout: 60_000 }, () => {
	describe("a controller with a base class under @UseGuards() of @nestjs/common", () => {
		it.each([
			["the class it extends", "FromSecured"],
			["a class under an alias of the decorator", "FromAlias"],
			["a class two levels up", "FromDeep"]
		])("is present for %s", (_, name) => {
			expect.assertions(1);

			expect(inherited(name)).toBe("present");
		});
	});

	describe("a controller whose base classes were all read and guard nothing", () => {
		it.each([
			["no base class, whatever its own decorators", "Alone"],
			["base classes with other NestJS decorators", "FromPlain"],
			["a base class under @UseGuards() without a guard", "FromEmpty"]
		])("is absent for %s", (_, name) => {
			expect.assertions(1);

			expect(inherited(name)).toBe("absent");
		});
	});

	describe("a controller with a base class that cannot be read", () => {
		it.each([
			["a base class under a decorator of the project", "FromOpaque"],
			["the result of a call", "FromCall"],
			["a class of a package", "FromPackage"]
		])("is unknown for %s", (_, name) => {
			expect.assertions(1);

			expect(inherited(name)).toBe("unknown");
		});
	});
});
