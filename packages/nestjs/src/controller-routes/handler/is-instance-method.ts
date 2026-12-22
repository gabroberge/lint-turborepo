import type { ESTree } from "@oxlint/plugins";

/** Whether a class member is an instance method, abstract or not: neither static, a constructor nor an accessor. */
export function isInstanceMethod(member: ESTree.ClassElement): member is ESTree.MethodDefinition {
	if (member.type !== "MethodDefinition" && member.type !== "TSAbstractMethodDefinition") {
		return false;
	}

	return !member.static && member.kind === "method";
}
