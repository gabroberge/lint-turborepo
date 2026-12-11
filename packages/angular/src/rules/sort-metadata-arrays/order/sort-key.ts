import { identifierName, rootCallee, staticString, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * The name an array element sorts by, or `null` when it cannot move.
 *
 * An identifier sorts by its name, and a call or member access by the
 * identifier it starts from: `RouterModule` for `RouterModule.forRoot(routes)`.
 * A string, such as an `inputs` entry, sorts by its text, and a provider
 * object by its `provide` token. A spread, a hole, a template with
 * expressions, and any other expression stay where they are.
 */
export function sortKey(element: ESTree.ArrayExpression["elements"][number]): string | null {
	if (element === null || element.type === "SpreadElement") {
		return null;
	}

	const expression = unwrapExpression(element);
	if (expression.type === "ObjectExpression") {
		return providedTokenName(expression);
	}

	if (expression.type === "Literal" || expression.type === "TemplateLiteral") {
		return staticString(expression);
	}

	if (
		expression.type !== "Identifier" &&
		expression.type !== "MemberExpression" &&
		expression.type !== "CallExpression"
	) {
		return null;
	}

	return identifierName(rootCallee(expression));
}

function providedTokenName(provider: ESTree.ObjectExpression): string | null {
	for (const property of provider.properties) {
		if (property.type === "Property" && !property.computed && identifierName(property.key) === "provide") {
			return identifierName(rootCallee(property.value));
		}
	}

	return null;
}
