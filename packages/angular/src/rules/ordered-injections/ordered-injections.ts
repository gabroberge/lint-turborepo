/**
 * Sort the properties a class injects with `inject()` by name.
 *
 * An injection is a field initialized by a direct call to one of
 * `functionNames` (`["inject"]` by default), with or without type arguments
 * and options: `inject(Router)`, `inject<Token>(TOKEN)`,
 * `inject(Router, { optional: true })`. An access on the result, such as
 * `inject(Store).state`, an assignment in the constructor and a call through
 * a member are not injections.
 *
 * Injections sort only within groups of consecutive fields. A member that is
 * not an injection, a change of accessibility, `readonly` or `static`, or a
 * blank line starts a new group. Groups never merge or move. Names compare
 * with `localeCompare(name, "en")`.
 *
 * Each unsorted group gets one report, and autofix rewrites the group in one
 * edit. A field moves with the comments above it and at the end of its line,
 * and the text between fields stays. When an injection reads another field of
 * its group through `this` and sorting would move one past the other, the
 * group is reported without a fix.
 *
 * Deliberate limitations:
 * - The injection function is recognized by name, not by its import.
 * - A read through destructuring or the class name, such as
 *   `const { router } = this` or `Example.router`, is not seen as a dependency.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const orderedInjectionsRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [{ functionNames: ["inject"] }],
		docs: {
			description: "Sort the properties a class injects with inject() alphabetically.",
			recommended: true
		},
		fixable: "code",
		messages: {
			unsorted: "Sort these injected properties alphabetically."
		},
		schema: [
			{
				additionalProperties: false,
				properties: {
					functionNames: {
						items: { type: "string" },
						type: "array",
						uniqueItems: true
					}
				},
				type: "object"
			}
		],
		type: "layout"
	},
	name: "ordered-injections"
};
