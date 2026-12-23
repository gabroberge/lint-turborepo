import type { ClassDeclaration } from "typescript";

import { typedDeclaredScope } from "../injection-scope";
import type { ProgramReader } from "../module-metadata";
import { declarationToken } from "../module-metadata";
import { typedNestDecorators } from "../nest-decorator";
import { appliedEnhancers } from "./applied-enhancers";
import type { IndexedClass } from "./module-index";
import { parameterToken } from "./parameter-token";

/**
 * What a class declares for the index, before any module is read: its
 * identity, its NestJS decorators, its scope, the tokens of its own
 * constructor and the enhancers it applies by name. `null` for a class
 * without a name, which nothing can list.
 */
export function classRecord(reader: ProgramReader, declaration: ClassDeclaration): IndexedClass | null {
	const { checker, ts } = reader;
	if (declaration.name === undefined) {
		return null;
	}

	const classConstructor = declaration.members.find((member) => ts.isConstructorDeclaration(member));
	const parameters = classConstructor?.parameters ?? [];

	return {
		declaration,
		decorators: typedNestDecorators(ts, checker, declaration).map((decorator) => ({
			name: decorator.name,
			package: decorator.package
		})),
		enhancers: appliedEnhancers(reader, declaration),
		instantiations: [],
		listings: [],
		parameters: parameters.map((parameter) => ({ token: parameterToken(reader, parameter) })),
		scope: typedDeclaredScope(ts, checker, declaration),
		token: declarationToken(declaration.name)
	};
}
