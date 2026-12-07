import { identifier } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";

interface MemberFlags {
	computed?: boolean;
	optional?: boolean;
}

export function member(object: object, property: string, flags: MemberFlags = {}): ESTree.MemberExpression {
	return {
		computed: flags.computed ?? false,
		object,
		optional: flags.optional ?? false,
		property: identifier(property),
		type: "MemberExpression"
	} as unknown as ESTree.MemberExpression;
}
