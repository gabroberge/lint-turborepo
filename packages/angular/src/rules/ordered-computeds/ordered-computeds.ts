/**
 * Sort a class's `computed()` signals by name.
 *
 * A computed is a field initialized by a direct call to `computed`, with or
 * without type arguments and options.
 *
 * Computeds sort only within groups of consecutive fields. A member that is
 * not a computed, a change of accessibility, `readonly` or `static`, or a
 * blank line starts a new group. Groups never merge or move. Names compare
 * with `localeCompare(name, "en")`.
 *
 * Each unsorted group gets one report, and autofix rewrites the group in one
 * edit. A field moves with the comments above it and at the end of its line,
 * and the text between fields stays.
 *
 * A `computed()` callback runs on first read, not when the field
 * initializes, so the fix applies whatever the callbacks read, as long as
 * every computed of the group writes its callback inline and passes no other
 * argument that uses the instance's `this` or `super`; a `this` inside a
 * `function` is that function's own. Such an argument runs during
 * initialization and could read another computed, running its callback
 * before the fields it reads exist: the group is then reported without a
 * fix.
 *
 * Deliberate limitations:
 * - `computed` is recognized by name, not by its import.
 * - A read through destructuring or the class name is not seen as a
 *   dependency.
 * - The fix guard does not follow which computed an argument reaches. A
 *   group with a callback that is not inline, or with an argument that uses
 *   the instance's `this` or `super`, is reported without a fix even when
 *   sorting it would be safe.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const orderedComputedsRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Sort the computed signals of a class alphabetically.",
			recommended: true
		},
		fixable: "code",
		messages: {
			unsorted: "Sort these computeds alphabetically."
		},
		schema: [],
		type: "layout"
	},
	name: "ordered-computeds"
};
