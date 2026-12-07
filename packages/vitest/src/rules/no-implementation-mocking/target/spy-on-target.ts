import { staticString } from "@gabroberge/oxlint-estree";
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

	const [receiverArgument, methodArgument] = call.arguments;
	if (receiverArgument === undefined || methodArgument === undefined) {
		return null;
	}

	if (receiverArgument.type === "SpreadElement" || methodArgument.type === "SpreadElement") {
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
