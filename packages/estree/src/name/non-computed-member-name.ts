import type { ESTree } from "@oxlint/plugins";

/**
 * The property name of a dotted member access, `object.name` or
 * `object?.name`. Computed access, even with a static string (`object["name"]`),
 * and private names have none. Unlike `staticMemberName`, it does not read
 * computed keys.
 */
export function nonComputedMemberName(member: ESTree.MemberExpression): string | null {
	if (member.computed || member.property.type !== "Identifier") {
		return null;
	}

	return member.property.name;
}
