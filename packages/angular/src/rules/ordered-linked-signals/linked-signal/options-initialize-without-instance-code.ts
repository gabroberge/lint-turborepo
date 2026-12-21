import { instanceReferences, isInlineFunction } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

type ObjectMember = ESTree.ObjectExpression["properties"][number];

/**
 * Whether a `linkedSignal()` field in its options form runs no code that can
 * reach the instance when it initializes. A source, computation or equality
 * function written inline only runs on first read. Any other option, such as
 * a source passed as `this.items`, is evaluated during initialization, and
 * must not use the instance's `this` or `super`: it could capture a field
 * that is not initialized yet, or run another signal's computation before the
 * fields it reads exist.
 */
export function optionsInitializeWithoutInstanceCode(field: ESTree.PropertyDefinition): boolean {
	if (field.value?.type !== "CallExpression") {
		return false;
	}

	const [options, ...rest] = field.value.arguments;
	if (options?.type !== "ObjectExpression") {
		return false;
	}

	return options.properties.every(isDeferredOrDetached) && rest.every((argument) => !reachesInstance(argument));
}

function isDeferredOrDetached(member: ObjectMember): boolean {
	if (member.type === "Property" && member.kind === "init" && !member.computed && isInlineFunction(member.value)) {
		return true;
	}

	return !reachesInstance(member);
}

function reachesInstance(node: ESTree.Node): boolean {
	return instanceReferences(node).length > 0;
}
