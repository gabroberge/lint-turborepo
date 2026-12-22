import type { ImportBinding } from "@gabroberge/oxlint-estree";
import { isTypeOnlyImport, referencedImport, typeNameRoot } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

export interface TypeOnlyReference {
	binding: ImportBinding;
	/** The name as written, without type arguments: `Repository` in `Repository<User>`. */
	name: ESTree.TSTypeName;
}

/**
 * The type-only import a type refers to directly: a reference to a name, or
 * to a member of a namespace, that `import type` or an inline `type`
 * specifier binds. `null` for a value import, a local type, and a type that
 * only wraps such a name, as a union or an array does.
 */
export function typeOnlyReference(sourceCode: SourceCode, type: ESTree.TSType | null): TypeOnlyReference | null {
	if (type?.type !== "TSTypeReference") {
		return null;
	}

	const root = typeNameRoot(type.typeName);
	if (root === null) {
		return null;
	}

	const binding = referencedImport(sourceCode, root);
	if (binding === null || !isTypeOnlyImport(binding)) {
		return null;
	}

	return { binding, name: type.typeName };
}
