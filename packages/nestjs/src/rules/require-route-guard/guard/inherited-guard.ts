import { extendedDeclarations } from "@gabroberge/typescript-ast";
import type { ClassDeclaration } from "typescript";

import type { ProgramReader } from "../../../module-metadata";
import { isProjectFile } from "../../../module-metadata";
import { NEST_COMMON, typedNestDecorators } from "../../../nest-decorator";
import type { Presence } from "./presence";

/**
 * Whether a class the controller extends, at any depth, guards its routes
 * with `@UseGuards()` of `@nestjs/common` and at least one argument, the
 * base classes being resolved through the program, in any file.
 *
 * `unknown` when a base class cannot be read: it is not one class declared
 * in a file of the project, such as the result of a call or a class of a
 * package, or it has a decorator that does not come from a NestJS package,
 * which may apply a guard.
 */
export function inheritedGuard(reader: ProgramReader, declaration: ClassDeclaration): Presence {
	const seen = new Set<ClassDeclaration>([declaration]);
	let current = declaration;

	while (hasBase(reader, current)) {
		const base = baseClass(reader, current);
		if (base === null || seen.has(base)) {
			return "unknown";
		}

		const guard = ownGuard(reader, base);
		if (guard !== "absent") {
			return guard;
		}

		seen.add(base);
		current = base;
	}

	return "absent";
}

function baseClass(reader: ProgramReader, declaration: ClassDeclaration): ClassDeclaration | null {
	const { checker, ts } = reader;
	const declarations = extendedDeclarations(ts, checker, declaration);
	const [base] = declarations;
	if (base === undefined || declarations.length !== 1 || !ts.isClassDeclaration(base)) {
		return null;
	}

	if (!isProjectFile(reader, base.getSourceFile())) {
		return null;
	}

	return base;
}

function hasBase(reader: ProgramReader, declaration: ClassDeclaration): boolean {
	const clauses = declaration.heritageClauses ?? [];

	return clauses.some((clause) => clause.token === reader.ts.SyntaxKind.ExtendsKeyword);
}

function ownGuard(reader: ProgramReader, declaration: ClassDeclaration): Presence {
	const { checker, ts } = reader;
	const written = ts.getDecorators(declaration) ?? [];
	const recognized = typedNestDecorators(ts, checker, declaration);

	const guards = recognized.some(
		(decorator) =>
			decorator.package === NEST_COMMON && decorator.name === "UseGuards" && decorator.arguments.length > 0
	);
	if (guards) {
		return "present";
	}

	if (recognized.length !== written.length) {
		return "unknown";
	}

	return "absent";
}
