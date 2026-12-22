/**
 * Disallow `forwardRef()`, for teams that keep their dependency graph free of
 * cycles. Every call of `forwardRef` bound to its import from
 * `@nestjs/common` is reported, wherever it is written.
 *
 * The rule does not look for a cycle, and a `forwardRef()` does not prove
 * one: it can outlive the cycle it served. A cycle that must stay is
 * silenced with a disable comment that says why.
 *
 * The message follows the place of the call: an element of an `imports`
 * array is a module import, the argument of `@Inject()` or an element of an
 * `inject` array is an injected dependency. There, it names the target when
 * the callback only returns a plain name. Anywhere else, the general message
 * is used and nothing is named.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

const CIRCULAR_DEPENDENCY =
	"Avoid `forwardRef()`: it is meant for circular dependencies, which are better removed, for example by moving the shared logic to a third provider.";

const CIRCULAR_IMPORT =
	"Avoid `forwardRef()`: it is meant for circular imports between modules, which are better removed.";

export const noForwardRefRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "warn",
	meta: {
		docs: {
			description: "Disallow `forwardRef()`, which is meant for circular dependencies.",
			recommended: false
		},
		messages: {
			circularDependency: CIRCULAR_DEPENDENCY,
			circularImport: CIRCULAR_IMPORT,
			importDirectly: `${CIRCULAR_IMPORT} If \`{{target}}\` is not part of a cycle, import it directly.`,
			injectDirectly: `${CIRCULAR_DEPENDENCY} If \`{{target}}\` is not part of a cycle, inject it directly.`
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-forward-ref"
};
