/**
 * Disallow an entry that repeats an earlier entry in a `.each` / `.for` table.
 *
 * A repeated entry runs the same case twice and adds nothing but noise, or
 * hides the case that was meant to be written. The first occurrence is kept;
 * each later copy is reported on the entry itself. Three copies therefore
 * produce two reports.
 *
 * Only a static array table is checked. Entries are compared by value, as
 * written, so formatting, comments, quote style, and `as const` / `satisfies`
 * wrappers do not distinguish them:
 * - Strings, numbers, bigints, booleans, `null`, and `undefined` are compared
 *   by value and type: `1` and `"1"`, `null` and `undefined`, `1` and `1n`,
 *   `[1]` and `1` are different entries. A template literal with no
 *   interpolation is the string it spells. `undefined` counts only when it is
 *   the global one: a binding named `undefined` in scope makes it a variable.
 * - Numbers are compared by value, so `1`, `1.0`, and `0x1` are the same entry.
 *   `0` and `-0` are different, as they are to `toBe`.
 * - Arrays are compared element by element. Objects are compared property by
 *   property in written order: key order is part of the entry, so
 *   `{ a: 1, b: 2 }` and `{ b: 2, a: 1 }` are different entries. `a` and `"a"`
 *   are the same key.
 *
 * Nothing is evaluated. An entry that contains anything else is never
 * reported: identifiers other than `undefined`, interpolated templates,
 * calls, `new`, regular expressions, functions, spreads, holes, computed or
 * numeric keys, methods, and accessors. A table that is a variable, a call,
 * or contains a spread is not checked, and tagged template tables are ignored.
 *
 * Recognized callees match `test-call.ts`: `it` / `test` / `describe` plus
 * `only`, `skip`, `todo`, `concurrent`, `sequential`, `fails`, `failing`,
 * `skipIf`, and `runIf` before `.each` or `.for`.
 *
 * No autofix. Which copy to keep, or which case was meant instead, is for the
 * author to decide.
 *
 * Deliberate limitation: renamed imports, `xit` / `fit` / `xtest`, and
 * computed access (`it["each"]`) are not recognized.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noDuplicateTestCaseRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow an entry that repeats an earlier entry in a `.each` / `.for` table.",
			recommended: true
		},
		messages: {
			duplicateCase: "This case repeats an earlier case in the same table. Remove it or write the intended case."
		},
		schema: [],
		type: "problem"
	},
	name: "no-duplicate-test-case"
};
