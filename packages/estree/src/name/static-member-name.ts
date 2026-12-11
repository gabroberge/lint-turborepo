import type { ESTree } from "@oxlint/plugins";

import { nonComputedMemberName } from "./non-computed-member-name";
import { staticString } from "./static-string";

/**
 * The property name a member access reads when it is known statically:
 * `object.name`, `object["name"]`, or `` object[`name`] ``. A private name or
 * any other computed property has none.
 */
export function staticMemberName(member: ESTree.MemberExpression): string | null {
	if (member.computed) {
		return staticString(member.property);
	}

	return nonComputedMemberName(member);
}
