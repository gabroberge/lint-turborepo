import { exportedName } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { MANAGED_CLASS_DECORATORS } from "./managed-class-decorators";
import { valueImportOf } from "./value-import-of";

/** `@Injectable()`, or an alias of it, bound to a named import of its NestJS module. */
export function isNamedDecorator(sourceCode: SourceCode, identifier: ESTree.IdentifierReference): boolean {
	const binding = valueImportOf(sourceCode, identifier);
	if (binding?.specifier.type !== "ImportSpecifier" || binding.specifier.importKind === "type") {
		return false;
	}

	const name = exportedName(binding.specifier.imported);
	if (name === null) {
		return false;
	}

	return MANAGED_CLASS_DECORATORS.get(binding.declaration.source.value)?.has(name) === true;
}
