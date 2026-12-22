import { isDeclaredInPackage } from "@gabroberge/typescript-ast";
import type ts from "typescript";

import type { ComponentMember } from "../../../component-members";
import { typescript } from "../../../workspace";

/** The types of the handles of what keeps running once started, by the package that declares them. */
const RUNNING_TYPES: ReadonlyMap<string, string> = new Map([
	["AfterRenderRef", "@angular/core"],
	["EffectRef", "@angular/core"],
	["Subscription", "rxjs"]
]);

/**
 * Whether the member is a field kept for what its initializer starts: its
 * declared or inferred type is the `EffectRef` of `effect()`, the
 * `AfterRenderRef` of `afterNextRender()` and the other render hooks, or an
 * RxJS `Subscription`. Nothing needs to read its name.
 */
export function isSideEffectField(checker: ts.TypeChecker, member: ComponentMember): boolean {
	const ts = typescript();

	return member.declarations.some((declaration) => {
		if (!ts.isPropertyDeclaration(declaration)) {
			return false;
		}

		const symbol = checker.getTypeAtLocation(declaration).getSymbol();
		if (symbol === undefined) {
			return false;
		}

		const packageName = RUNNING_TYPES.get(symbol.name);
		const typeDeclaration = symbol.declarations?.[0];

		return (
			packageName !== undefined &&
			typeDeclaration !== undefined &&
			isDeclaredInPackage(typeDeclaration, packageName)
		);
	});
}
