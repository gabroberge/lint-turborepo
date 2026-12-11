import { nonComputedMemberName, unwrapAwaitedExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

const PLAIN_TO_CLASS = new Set(["plainToInstance", "plainToClass"]);

export type InstantiationKind = "plain" | "transform";

/** `plainToInstance` / `plainToClass`, or a `.transform` member call. */
export function instantiationKind(call: ESTree.CallExpression): InstantiationKind | null {
	const callee = unwrapAwaitedExpression(call.callee);
	if (callee.type === "Identifier" && PLAIN_TO_CLASS.has(callee.name)) {
		return "plain";
	}

	if (callee.type !== "MemberExpression") {
		return null;
	}

	const method = nonComputedMemberName(callee);
	if (method === null) {
		return null;
	}

	if (PLAIN_TO_CLASS.has(method)) {
		return "plain";
	}

	if (method === "transform") {
		return "transform";
	}

	return null;
}
