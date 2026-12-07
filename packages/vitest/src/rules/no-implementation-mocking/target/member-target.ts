import { staticMemberName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { Resolve } from "../binding/binding-key";
import type { MethodTarget } from "./method-target";

/** `receiver.method` on an identifier receiver, with a statically known name. */
export function memberTarget(node: ESTree.Node, resolve: Resolve): MethodTarget | null {
	const member = unwrapExpression(node);
	if (member.type !== "MemberExpression") {
		return null;
	}

	const method = staticMemberName(member);
	if (method === null) {
		return null;
	}

	const receiver = resolve(member.object);
	if (receiver === null) {
		return null;
	}

	return { method, receiver };
}
