import { staticProperties, unwrapExpression } from "@gabroberge/typescript-ast";
import type { ClassDeclaration, Expression, ObjectLiteralExpression } from "typescript";

import { boundValue } from "./bound-value";
import type { ProgramReader } from "./program-reader";

/**
 * `expression` when it is an object literal whose `module` is `moduleClass`
 * itself, by its name or as `this`: the counterpart of `ownMetadataObject`
 * in a TypeScript program. `null` for anything else, an object for another
 * class included.
 */
export function ownLiteral(
	reader: ProgramReader,
	moduleClass: ClassDeclaration,
	expression: Expression | null
): ObjectLiteralExpression | null {
	const { ts } = reader;
	if (expression === null) {
		return null;
	}

	const object = unwrapExpression(ts, expression);
	if (!ts.isObjectLiteralExpression(object)) {
		return null;
	}

	const owner = staticProperties(ts, object).find((property) => property.key === "module");
	if (owner === undefined || !isModuleClass(reader, moduleClass, unwrapExpression(ts, owner.value))) {
		return null;
	}

	return object;
}

function isModuleClass(reader: ProgramReader, moduleClass: ClassDeclaration, value: Expression): boolean {
	if (value.kind === reader.ts.SyntaxKind.ThisKeyword) {
		return true;
	}

	const bound = boundValue(reader, value);

	return bound.kind === "class" && bound.declaration === moduleClass;
}
