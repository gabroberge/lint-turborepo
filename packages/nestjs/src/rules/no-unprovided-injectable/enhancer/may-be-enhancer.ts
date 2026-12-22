import { isDeclaredInPackage, resolvedSymbol, unwrapExpression } from "@gabroberge/typescript-ast";
import type { ClassDeclaration, Declaration, ExpressionWithTypeArguments, InterfaceDeclaration } from "typescript";

import type { ProgramReader } from "../../../module-metadata";
import { isProjectFile } from "../../../module-metadata";
import { NEST_COMMON } from "../../../nest-decorator";

/** The interfaces of `@nestjs/common` that guards, pipes, interceptors, filters and middleware implement. */
const ENHANCER_INTERFACES: ReadonlySet<string> = new Set([
	"CanActivate",
	"ExceptionFilter",
	"NestInterceptor",
	"NestMiddleware",
	"PipeTransform",
	"RpcExceptionFilter",
	"WsExceptionFilter"
]);

/**
 * Whether a class may be a guard, a pipe, an interceptor, a filter, a
 * middleware or a Passport strategy, which Nest uses without a module
 * providing them. It is one when it implements `CanActivate`,
 * `PipeTransform`, `NestInterceptor`, an exception filter interface or
 * `NestMiddleware`, each identified by its declaration in `@nestjs/common`,
 * itself or through the classes and interfaces of the project it extends
 * and implements.
 *
 * It may be one whenever what it inherits cannot be read to the end: a base
 * class a call returns, as `PassportStrategy(Strategy)` does, a class or an
 * interface of a package other than `@nestjs/common`, a type alias, a name
 * the program does not resolve. The interfaces of the default library, and
 * the other interfaces of `@nestjs/common`, make no enhancer.
 */
export function mayBeEnhancer(reader: ProgramReader, declaration: ClassDeclaration): boolean {
	return inheritsEnhancer(reader, declaration, new Set());
}

function inheritsEnhancer(
	reader: ProgramReader,
	declaration: ClassDeclaration | InterfaceDeclaration,
	seen: Set<Declaration>
): boolean {
	if (seen.has(declaration)) {
		return false;
	}

	seen.add(declaration);

	const inherited = (declaration.heritageClauses ?? []).flatMap((clause) => clause.types);

	return inherited.some((type) => isEnhancerType(reader, type, seen));
}

function isEnhancerDeclaration(reader: ProgramReader, declaration: Declaration, seen: Set<Declaration>): boolean {
	const { program, ts } = reader;
	const sourceFile = declaration.getSourceFile();
	const inheritable = ts.isClassDeclaration(declaration) || ts.isInterfaceDeclaration(declaration);
	if (isProjectFile(reader, sourceFile)) {
		return !inheritable || inheritsEnhancer(reader, declaration, seen);
	}

	if (!ts.isInterfaceDeclaration(declaration)) {
		return true;
	}

	if (program.isSourceFileDefaultLibrary(sourceFile)) {
		return false;
	}

	return !isDeclaredInPackage(declaration, NEST_COMMON) || ENHANCER_INTERFACES.has(declaration.name.text);
}

function isEnhancerType(reader: ProgramReader, type: ExpressionWithTypeArguments, seen: Set<Declaration>): boolean {
	const { checker, ts } = reader;
	const declarations = resolvedSymbol(ts, checker, unwrapExpression(ts, type.expression))?.declarations ?? [];
	if (declarations.length === 0) {
		return true;
	}

	return declarations.some((declaration) => isEnhancerDeclaration(reader, declaration, seen));
}
