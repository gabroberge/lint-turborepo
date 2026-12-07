import { unwrapAwaitedExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { Resolve } from "../binding/binding-key";
import { memberTarget } from "./member-target";
import type { MethodTarget } from "./method-target";

/** The method called by `receiver.method(...)`, optionally awaited. */
export function methodCallTarget(node: ESTree.Node, resolve: Resolve): MethodTarget | null {
	const call = unwrapAwaitedExpression(node);
	if (call.type !== "CallExpression") {
		return null;
	}

	return memberTarget(call.callee, resolve);
}
