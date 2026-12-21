/**
 * Sort a class's `linkedSignal()` fields by name.
 *
 * A linked signal is a field initialized by a direct call to `linkedSignal`,
 * in its callback or options form, with or without type arguments.
 *
 * Linked signals sort only within groups of consecutive fields. A member
 * that is not a linked signal, a change of accessibility, `readonly` or
 * `static`, or a blank line starts a new group. Groups never merge or move.
 * Names compare with `localeCompare(name, "en")`.
 *
 * Each unsorted group gets one report, and autofix rewrites the group in one
 * edit. A field moves with the comments above it and at the end of its line,
 * and the text between fields stays.
 *
 * A linked signal's source, computation and equality functions run on first
 * read, not when the field initializes, so the fix applies whatever they
 * read, as long as every linked signal of the group writes them inline and
 * nothing else it passes uses the instance's `this` or `super`; a `this`
 * inside a `function` or accessor is that function's own. Such an expression
 * runs during initialization: a source passed as `this.items` captures a
 * field that may not exist yet, and a read of another linked signal runs its
 * computation before the fields it reads exist. The group is then reported
 * without a fix.
 *
 * Deliberate limitations:
 * - `linkedSignal` is recognized by name, not by its import.
 * - The fix guard does not follow which field such an expression reaches. A
 *   group with a function that is not inline, or with another expression
 *   that uses the instance's `this` or `super`, is reported without a fix
 *   even when sorting it would be safe.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const orderedLinkedSignalsRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Sort the linked signals of a class alphabetically.",
			recommended: true
		},
		fixable: "code",
		messages: {
			unsorted: "Sort these linked signals alphabetically."
		},
		schema: [],
		type: "layout"
	},
	name: "ordered-linked-signals"
};
