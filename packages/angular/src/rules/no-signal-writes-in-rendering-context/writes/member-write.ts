import type { PropertyRead, SafePropertyRead } from "@angular/compiler";

import type { TemplateContext } from "../../../workspace";
import { compilerCli, typescript } from "../../../workspace";
import { bodyWrite } from "./body-write";

/**
 * The signal write that the getter or the method which `read` resolves to
 * holds, or `null` when it resolves to anything else, to a declaration
 * outside the program, or to a member that writes no signal. A write behind
 * another call is not followed.
 */
export function memberWrite(context: TemplateContext, read: PropertyRead | SafePropertyRead): string | null {
	const symbol = context.symbolOf(read);
	if (symbol?.kind !== compilerCli().SymbolKind.Expression) {
		return null;
	}

	const ts = typescript();

	for (const declaration of context.tsSymbolOf(symbol)?.declarations ?? []) {
		const isMember = ts.isGetAccessorDeclaration(declaration) || ts.isMethodDeclaration(declaration);
		if (!isMember || declaration.getSourceFile().isDeclarationFile) {
			continue;
		}

		const call = bodyWrite(context.checker, declaration);
		if (call !== null) {
			return call;
		}
	}

	return null;
}
