import { isTypeOnlyImport, referencedImport } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { forwardedExpression, isForwardRefCall } from "../../../forward-ref";
import type { InjectionSite } from "../../../injection-site";
import { commonDecorator } from "../../../nest-decorator";

/**
 * The type name of a site decorated `@Inject(forwardRef(() => X))` and typed
 * `X`, alone or with type arguments, where `Inject` and `forwardRef` are the
 * `@nestjs/common` exports and `X` is bound to a value import. `null` for any
 * other site.
 *
 * Resolves names in scope: call it while visiting.
 */
export function unwrappedForwardRefType(
	sourceCode: SourceCode,
	site: InjectionSite
): ESTree.IdentifierReference | null {
	const type = site.type;
	if (type?.type !== "TSTypeReference" || type.typeName.type !== "Identifier") {
		return null;
	}

	const typeName = type.typeName;
	if (forwardedName(sourceCode, site.decorators) !== typeName.name || !isValueImport(sourceCode, typeName)) {
		return null;
	}

	return typeName;
}

function forwardedName(sourceCode: SourceCode, decorators: readonly ESTree.Decorator[]): string | null {
	const [token] = commonDecorator(sourceCode, decorators, "Inject")?.arguments ?? [];
	if (token?.type !== "CallExpression" || !isForwardRefCall(sourceCode, token)) {
		return null;
	}

	const forwarded = forwardedExpression(token);
	if (forwarded?.type !== "Identifier") {
		return null;
	}

	return forwarded.name;
}

function isValueImport(sourceCode: SourceCode, name: ESTree.IdentifierReference): boolean {
	const binding = referencedImport(sourceCode, name);

	return binding !== null && !isTypeOnlyImport(binding);
}
