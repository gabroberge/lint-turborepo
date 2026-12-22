import type { MappedTypeNode, ObjectType, Type, TypeChecker } from "typescript";

import type { TypeScript } from "../typescript";
import { unionConstituents } from "./union-constituents";

/** A mapped type, as TypeScript's checker holds it. */
interface MappedType extends ObjectType {
	declaration: MappedTypeNode;
}

/**
 * Whether a value of the type, once known not to be `null` or `undefined`,
 * is of a mapped type that makes its properties `readonly`, such as
 * `Readonly<User>`: the declaration of such a property does not say it.
 */
export function isReadonlyMapped(ts: TypeScript, checker: TypeChecker, type: Type): boolean {
	return unionConstituents(checker.getNonNullableType(type)).every((constituent) => {
		if (!isMapped(ts, constituent)) {
			return false;
		}

		const token = constituent.declaration.readonlyToken;

		return token !== undefined && token.kind !== ts.SyntaxKind.MinusToken;
	});
}

function isMapped(ts: TypeScript, type: Type): type is MappedType {
	const { ObjectFlags, TypeFlags } = ts;

	return (type.flags & TypeFlags.Object) !== 0 && ((type as ObjectType).objectFlags & ObjectFlags.Mapped) !== 0;
}
