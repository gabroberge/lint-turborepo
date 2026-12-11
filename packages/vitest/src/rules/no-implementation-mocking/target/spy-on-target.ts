import { expressionArgument, staticString } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { Resolve } from "../binding/binding-key";
import type { MethodTarget } from "./method-target";

/**
 * The method spied by `vi.spyOn(receiver, "method")`. A getter or setter spy
 * (third argument) does not replace a method call.
 */
export function spyOnTarget(call: ESTree.CallExpression, resolve: Resolve): MethodTarget | null {
	if (call.arguments.length !== 2) {
		return null;
	}

	const receiverArgument = expressionArgument(call.arguments[0]);
	const methodArgument = expressionArgument(call.arguments[1]);
	if (receiverArgument === null || methodArgument === null) {
		return null;
	}

	const method = staticString(methodArgument);
	if (method === null) {
		return null;
	}

	const receiver = resolve(receiverArgument);
	if (receiver === null) {
		return null;
	}

	return { method, receiver };
}
