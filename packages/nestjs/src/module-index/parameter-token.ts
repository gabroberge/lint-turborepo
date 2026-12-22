import type { EntityName, ParameterDeclaration, TypeNode } from "typescript";

import type { ProgramReader, TokenIdentity } from "../module-metadata";
import { injectionToken, nameToken } from "../module-metadata";
import { NEST_COMMON, typedNestDecorators } from "../nest-decorator";

/**
 * The token Nest injects into a constructor parameter: the argument of its
 * `@Inject()` of `@nestjs/common`, or else the class its type names. Unknown
 * for any other type, an interface, a union and a type-only import included,
 * which leave no class at run time.
 */
export function parameterToken(reader: ProgramReader, parameter: ParameterDeclaration): TokenIdentity {
	const { checker, ts } = reader;
	const inject = typedNestDecorators(ts, checker, parameter).find(
		(decorator) => decorator.package === NEST_COMMON && decorator.name === "Inject"
	);
	const [argument] = inject?.arguments ?? [];
	if (argument !== undefined) {
		return injectionToken(reader, argument);
	}

	return typeToken(reader, parameter.type);
}

function isTypeOnly(reader: ProgramReader, name: EntityName): boolean {
	const { checker, ts } = reader;
	let root = name;
	while (ts.isQualifiedName(root)) {
		root = root.left;
	}

	const declarations = checker.getSymbolAtLocation(root)?.declarations ?? [];

	return declarations.some((declaration) => ts.isTypeOnlyImportOrExportDeclaration(declaration));
}

function typeToken(reader: ProgramReader, type: TypeNode | undefined): TokenIdentity {
	if (type === undefined || !reader.ts.isTypeReferenceNode(type) || isTypeOnly(reader, type.typeName)) {
		return { kind: "unknown" };
	}

	return nameToken(reader, type.typeName);
}
