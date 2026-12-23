import type { TypeScript } from "@gabroberge/typescript-ast";
import type { ClassElement, ClassLikeDeclaration } from "typescript";

import { declaredProperty } from "./declared-property";
import { ownedProperties } from "./owned-properties";

/**
 * Instance fields declared on a subclass. A class decorator, constructor,
 * method, accessor, index signature, or computed name makes ownership unknown.
 */
export function leafProperties(ts: TypeScript, node: ClassLikeDeclaration): Set<string> | null {
	if ((ts.getDecorators(node)?.length ?? 0) > 0) {
		return null;
	}

	return ownedProperties(ts, node, leafMemberProperties);
}

function leafMemberProperties(ts: TypeScript, member: ClassElement): readonly string[] | null {
	if (ts.isPropertyDeclaration(member)) {
		return declaredProperty(ts, member.name);
	}

	return null;
}
