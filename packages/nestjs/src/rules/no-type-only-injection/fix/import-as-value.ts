import type { ImportBinding } from "@gabroberge/oxlint-estree";
import { importTypeKeywordRange, inlineTypeKeywordRange, namedSpecifiers } from "@gabroberge/oxlint-estree";
import type { Fix, Fixer, SourceCode } from "@oxlint/plugins";

/**
 * Turn a type-only import binding into a value import. Under `import type`,
 * the other specifiers of the declaration take an inline `type`, so they stay
 * type-only.
 */
export function importAsValue(fixer: Fixer, sourceCode: SourceCode, binding: ImportBinding): Fix[] {
	const { declaration, specifier } = binding;

	if (specifier.type === "ImportSpecifier" && specifier.importKind === "type") {
		return [fixer.removeRange(inlineTypeKeywordRange(sourceCode.text, specifier))];
	}

	const others = namedSpecifiers(declaration).filter((other) => other !== specifier);

	return [
		fixer.removeRange(importTypeKeywordRange(sourceCode, declaration)),
		...others.map((other) => fixer.insertTextBefore(other, "type "))
	];
}
