import { classMemberName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

export interface DecoratedTarget {
	decorators: readonly ESTree.Decorator[];
	/** How a message names the target: `` `find` ``, `` the parameter `id` ``, `this class`. */
	label: string;
}

/**
 * What a class declares with at least one decorator, in source order: the
 * class itself, its methods and properties, and the parameters of its methods,
 * constructor included. A nested class is not entered.
 */
export function decoratedTargets(node: ESTree.Class): DecoratedTarget[] {
	const targets = [
		{ decorators: node.decorators, label: quotedOr(node.id?.name ?? null, "this class") },
		...node.body.body.flatMap(memberTargets)
	];

	return targets.filter((target) => target.decorators.length > 0);
}

function boundPattern(parameter: ESTree.ParamPattern): ESTree.Node {
	if (parameter.type === "TSParameterProperty") {
		return parameter.parameter;
	}

	return parameter;
}

function memberTarget(member: ESTree.MethodDefinition | ESTree.PropertyDefinition): DecoratedTarget {
	return { decorators: member.decorators, label: quotedOr(classMemberName(member), "this member") };
}

function memberTargets(member: ESTree.ClassElement): DecoratedTarget[] {
	if (member.type === "MethodDefinition") {
		return [memberTarget(member), ...member.value.params.map(parameterTarget)];
	}

	if (member.type === "PropertyDefinition") {
		return [memberTarget(member)];
	}

	return [];
}

function parameterLabel(parameter: ESTree.ParamPattern): string {
	const pattern = boundPattern(parameter);
	if (pattern.type !== "Identifier") {
		return "this parameter";
	}

	return `the parameter \`${pattern.name}\``;
}

function parameterTarget(parameter: ESTree.ParamPattern): DecoratedTarget {
	return { decorators: parameter.decorators ?? [], label: parameterLabel(parameter) };
}

function quotedOr(name: string | null, fallback: string): string {
	if (name === null) {
		return fallback;
	}

	return `\`${name}\``;
}
