import type { ESTree } from "@oxlint/plugins";

import type { InjectionSite } from "./injection-site";
import { parameterSite } from "./parameter-site";

/** The constructor parameters and the properties of a class, in source order. */
export function injectionSites(node: ESTree.Class): InjectionSite[] {
	return node.body.body.flatMap((member) => memberSites(member));
}

function memberSites(member: ESTree.ClassElement): InjectionSite[] {
	if (member.type === "PropertyDefinition") {
		return [
			{
				decorators: member.decorators,
				node: member,
				target: "property",
				type: member.typeAnnotation?.typeAnnotation ?? null
			}
		];
	}

	if (member.type === "MethodDefinition" && member.kind === "constructor") {
		return member.value.params.map((parameter) => parameterSite(parameter));
	}

	return [];
}
