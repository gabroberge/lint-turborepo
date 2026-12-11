import type { ClassElement, ClassLikeDeclaration } from "typescript";

import { isNonInstanceMember } from "./is-non-instance-member";

/**
 * Instance properties of the class, as each member declares them. Returns
 * null as soon as one member makes ownership unknown.
 */
export function ownedProperties(
	node: ClassLikeDeclaration,
	memberProperties: (member: ClassElement) => readonly string[] | null
): Set<string> | null {
	const names = new Set<string>();

	for (const member of node.members) {
		if (isNonInstanceMember(member)) {
			continue;
		}

		const properties = memberProperties(member);
		if (properties === null) {
			return null;
		}

		for (const property of properties) {
			names.add(property);
		}
	}

	return names;
}
