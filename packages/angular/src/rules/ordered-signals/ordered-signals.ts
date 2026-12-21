/**
 * Sort a class's `signal()` fields by name.
 *
 * A signal is a field initialized by a direct call to `signal`, with or
 * without type arguments and options.
 *
 * Signals sort only within groups of consecutive fields. A member that is
 * not a signal, a change of accessibility, `readonly` or `static`, or a blank
 * line starts a new group. Groups never merge or move. Names compare with
 * `localeCompare(name, "en")`.
 *
 * Each unsorted group gets one report, and autofix rewrites the group in one
 * edit. A field moves with the comments above it and at the end of its line,
 * and the text between fields stays.
 *
 * A signal's initial value is evaluated when the field initializes, so a
 * field that reads another one of its group through `this` must stay on the
 * same side of it. When sorting by name would move one past the other, the
 * fix splits the group with blank lines into the fewest groups sorted by name
 * that keep every such pair, including through transitive reads, in written
 * order. Compatible reads stay in the same group.
 *
 * The group is reported without a fix when an initializer reaches the
 * instance in a way the rule cannot follow: a call of a member that is not a
 * signal field, a read of an accessor, `this` on its own or with a computed
 * key, or `super`. A call on a member's value, as in `this.store.items()`, is
 * not followed.
 *
 * Deliberate limitations:
 * - `signal` is recognized by name, not by its import.
 * - A read through destructuring or the class name is not seen as a
 *   dependency.
 * - A read inside an arrow function counts as a dependency, even when the
 *   function is only stored and runs later.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const orderedSignalsRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Sort the signals of a class alphabetically, keeping the order their initial values need.",
			recommended: true
		},
		fixable: "code",
		messages: {
			unsorted: "Sort these signals alphabetically."
		},
		schema: [],
		type: "layout"
	},
	name: "ordered-signals"
};
