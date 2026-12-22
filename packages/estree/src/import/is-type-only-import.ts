import type { ImportBinding } from "./import-binding";

/**
 * Whether the binding exists at compile time only: declared by
 * `import type …`, or by a specifier written with an inline `type`.
 */
export function isTypeOnlyImport(binding: ImportBinding): boolean {
	if (binding.declaration.importKind === "type") {
		return true;
	}

	return binding.specifier.type === "ImportSpecifier" && binding.specifier.importKind === "type";
}
