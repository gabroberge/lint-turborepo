import type { TypeScript } from "@gabroberge/typescript-ast";
import { isStatic, unwrapExpression } from "@gabroberge/typescript-ast";
import type { ClassDeclaration, ClassElement, FunctionLikeDeclaration } from "typescript";

/**
 * The functions a class of a TypeScript program declares as static members,
 * in source order, the counterpart of `staticFunctions`: its static methods,
 * and the functions written in place as the value of a static property.
 * Accessors are left out.
 */
export function staticMethods(ts: TypeScript, declaration: ClassDeclaration): FunctionLikeDeclaration[] {
	return declaration.members.flatMap((member) => {
		const declared = staticFunction(ts, member);
		if (declared === null) {
			return [];
		}

		return [declared];
	});
}

function staticFunction(ts: TypeScript, member: ClassElement): FunctionLikeDeclaration | null {
	if (!isStatic(ts, member)) {
		return null;
	}

	if (ts.isMethodDeclaration(member)) {
		return member;
	}

	if (!ts.isPropertyDeclaration(member) || member.initializer === undefined) {
		return null;
	}

	const value = unwrapExpression(ts, member.initializer);
	if (!ts.isArrowFunction(value) && !ts.isFunctionExpression(value)) {
		return null;
	}

	return value;
}
