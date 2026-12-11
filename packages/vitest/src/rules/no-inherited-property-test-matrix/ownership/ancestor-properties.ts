import type { ClassElement, ClassLikeDeclaration, ConstructorDeclaration } from "typescript";
import {
	getCombinedModifierFlags,
	isConstructorDeclaration,
	isGetAccessor,
	isIdentifier,
	isMethodDeclaration,
	isPropertyDeclaration,
	isSetAccessor,
	ModifierFlags
} from "typescript";

import { declaredProperty } from "./declared-property";
import { ownedProperties } from "./owned-properties";

/**
 * Instance fields an ancestor can own, including constructor parameter
 * properties and accessors. Methods are ignored. An index signature or
 * computed name makes ownership unknown.
 */
export function ancestorProperties(node: ClassLikeDeclaration): Set<string> | null {
	return ownedProperties(node, ancestorMemberProperties);
}

function ancestorMemberProperties(member: ClassElement): readonly string[] | null {
	if (isConstructorDeclaration(member)) {
		return parameterProperties(member);
	}

	if (isMethodDeclaration(member)) {
		return [];
	}

	if (isGetAccessor(member) || isSetAccessor(member) || isPropertyDeclaration(member)) {
		return declaredProperty(member.name);
	}

	return null;
}

function parameterProperties(declaration: ConstructorDeclaration): readonly string[] | null {
	const names: string[] = [];

	for (const parameter of declaration.parameters) {
		if ((getCombinedModifierFlags(parameter) & ModifierFlags.ParameterPropertyModifier) === 0) {
			continue;
		}

		if (!isIdentifier(parameter.name)) {
			return null;
		}

		names.push(parameter.name.text);
	}

	return names;
}
