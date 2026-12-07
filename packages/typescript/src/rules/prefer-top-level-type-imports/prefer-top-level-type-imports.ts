/**
 * Write type-only imports as a top-level `import type`, never as inline
 * `type` specifiers.
 *
 * This is the `prefer-top-level` style of import-x's
 * `consistent-type-specifier-style`, without the other styles.
 *
 * When every named specifier is an inline type, the fix moves `type` to the
 * top of the import: `import { type A, type B } from "x"` becomes
 * `import type { A, B } from "x"`. With `verbatimModuleSyntax`, this changes
 * what runs: TypeScript keeps the first one as `import {} from "x"`, which
 * still loads "x", and erases the second. The fix drops that load on purpose,
 * as typescript-eslint's `no-import-type-side-effects` does. A module that is
 * needed for its side effects gets its own `import "x"`.
 *
 * When the import also brings in values, or a default, the fix removes the
 * inline type specifiers and adds an `import type` for them on the next line.
 * `import D, { type A, B } from "x"` becomes `import D, { B } from "x"` and
 * `import type { A } from "x"`. Import attributes are copied to the new
 * import. The fix does not merge the new import with an existing
 * `import type` from the same module.
 *
 * Only import declarations are checked. `export { type A } from "x"` is left
 * alone.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const preferTopLevelTypeImportsRule: PluginRule = {
	create(context) {
		return {
			ImportDeclaration(node) {
				lint(context, node);
			}
		};
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Use a top-level `import type` instead of inline `type` specifiers.",
			recommended: true
		},
		fixable: "code",
		messages: {
			inlineType: "Use a top-level `import type` instead of inline `type` specifiers."
		},
		schema: [],
		type: "suggestion"
	},
	name: "prefer-top-level-type-imports"
};
