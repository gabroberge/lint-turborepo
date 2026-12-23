import type { TypeScript } from "@gabroberge/typescript-ast";
import type { ClassElement, ClassLikeDeclaration, ConstructorDeclaration } from "typescript";

import { declaredProperty } from "./declared-property";
import { ownedProperties } from "./owned-properties";

/**
 * Instance fields an ancestor can own, including constructor parameter
 * properties and accessors. Methods are ignored. An index signature or
 * computed name makes ownership unknown.
 */
export function ancestorProperties(ts: TypeScript, node: ClassLikeDeclaration): Set<string> | null {
	return ownedProperties(ts, node, ancestorMemberProperties);
}

function ancestorMemberProperties(ts: TypeScript, member: ClassElement): readonly string[] | null {
	if (ts.isConstructorDeclaration(member)) {
		return parameterProperties(ts, member);
	}

	if (ts.isMethodDeclaration(member)) {
		return [];
	}

	if (ts.isGetAccessor(member) || ts.isSetAccessor(member) || ts.isPropertyDeclaration(member)) {
		return declaredProperty(ts, member.name);
	}

	return null;
}

function parameterProperties(ts: TypeScript, declaration: ConstructorDeclaration): readonly string[] | null {
	const names: string[] = [];

	for (const parameter of declaration.parameters) {
		if ((ts.getCombinedModifierFlags(parameter) & ts.ModifierFlags.ParameterPropertyModifier) === 0) {
			continue;
		}

		if (!ts.isIdentifier(parameter.name)) {
			return null;
		}

		names.push(parameter.name.text);
	}

	return names;
}
