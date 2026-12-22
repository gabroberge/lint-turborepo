import { startOf, staticProperties, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { tokenIdentityOf } from "./token-identity-of";

/**
 * `expression` when it is an object literal whose `module` is `moduleClass`
 * itself, by its name or as `this`: the metadata a static method returns for
 * its own class. `null` for anything else, an object for another class
 * included.
 */
export function ownMetadataObject(
	sourceCode: SourceCode,
	moduleClass: ESTree.Class,
	expression: ESTree.Expression | null
): ESTree.ObjectExpression | null {
	if (expression === null) {
		return null;
	}

	const object = unwrapExpression(expression);
	if (object.type !== "ObjectExpression") {
		return null;
	}

	const owner = staticProperties(object).find((property) => property.key === "module");
	if (owner === undefined || !isModuleClass(sourceCode, moduleClass, unwrapExpression(owner.value))) {
		return null;
	}

	return object;
}

function isModuleClass(sourceCode: SourceCode, moduleClass: ESTree.Class, value: ESTree.Expression): boolean {
	if (value.type === "ThisExpression") {
		return true;
	}

	const token = tokenIdentityOf(sourceCode, value);

	return moduleClass.id !== null && token.kind === "declaration" && token.start === startOf(moduleClass.id);
}
