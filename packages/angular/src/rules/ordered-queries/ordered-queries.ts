/**
 * Sort a component's or directive's signal queries by name.
 *
 * A query is a field initialized by a direct call to `viewChild`,
 * `viewChildren`, `contentChild`, `contentChildren`, `viewChild.required` or
 * `contentChild.required`, with or without type arguments and options. View
 * and content queries sort together.
 *
 * Queries sort only within groups of consecutive fields. A member that is not
 * a query, a change of accessibility, `readonly` or `static`, or a blank line
 * starts a new group. Groups never merge or move. Names compare with
 * `localeCompare(name, "en")`.
 *
 * Each unsorted group gets one report, and autofix rewrites the group in one
 * edit. A field moves with the comments above it and at the end of its line,
 * and the text between fields stays. When a query reads another field of its
 * group through `this` and sorting would move one past the other, the group
 * is reported without a fix.
 *
 * Deliberate limitations:
 * - The query functions are recognized by name, not by their import.
 * - A read through destructuring or the class name is not seen as a
 *   dependency.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const orderedQueriesRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Sort the signal view and content queries of a class alphabetically.",
			recommended: true
		},
		fixable: "code",
		messages: {
			unsorted: "Sort these queries alphabetically."
		},
		schema: [],
		type: "layout"
	},
	name: "ordered-queries"
};
