import type { ESTree } from "@oxlint/plugins";

/**
 * The text of a template literal in written order: each quasi, then the string
 * `resolve` gives for the expression that follows it, `null` when unknown.
 */
export function templateParts(
	template: ESTree.TemplateLiteral,
	resolve: (expression: ESTree.Expression) => string | null
): (string | null)[] {
	return template.quasis.flatMap((quasi, index) => {
		const text = quasi.value.cooked ?? quasi.value.raw;
		const expression = template.expressions[index];
		if (expression === undefined) {
			return [text];
		}

		return [text, resolve(expression)];
	});
}
