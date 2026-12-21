/**
 * Sort a component's or directive's signal inputs by name.
 *
 * An input is a field initialized by a direct call to `input`, `model`,
 * `input.required` or `model.required`, with or without type arguments and
 * options. Inputs and models sort together. An `@Input()` decorated field is
 * not an input for this rule.
 *
 * Inputs sort only within groups of consecutive fields. A member that is not
 * an input, a change of accessibility, `readonly` or `static`, or a blank
 * line starts a new group. Groups never merge or move. Names compare with
 * `localeCompare(name, "en")`.
 *
 * Each unsorted group gets one report, and autofix rewrites the group in one
 * edit. A field moves with the comments above it and at the end of its line,
 * and the text between fields stays. When an input reads another field of its
 * group through `this` and sorting would move one past the other, the group
 * is reported without a fix.
 *
 * Deliberate limitations:
 * - `input` and `model` are recognized by name, not by their import.
 * - A read through destructuring or the class name is not seen as a
 *   dependency.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const orderedInputsRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Sort the signal inputs and models of a class alphabetically.",
			recommended: true
		},
		fixable: "code",
		messages: {
			unsorted: "Sort these inputs alphabetically."
		},
		schema: [],
		type: "layout"
	},
	name: "ordered-inputs"
};
