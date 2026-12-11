import type { ClassElement, ClassLikeDeclaration } from "typescript";
import { getDecorators, isPropertyDeclaration } from "typescript";

import { declaredProperty } from "./declared-property";
import { ownedProperties } from "./owned-properties";

/**
 * Instance fields declared on a subclass. A class decorator, constructor,
 * method, accessor, index signature, or computed name makes ownership unknown.
 */
export function leafProperties(node: ClassLikeDeclaration): Set<string> | null {
	if ((getDecorators(node)?.length ?? 0) > 0) {
		return null;
	}

	return ownedProperties(node, leafMemberProperties);
}

function leafMemberProperties(member: ClassElement): readonly string[] | null {
	if (isPropertyDeclaration(member)) {
		return declaredProperty(member.name);
	}

	return null;
}
