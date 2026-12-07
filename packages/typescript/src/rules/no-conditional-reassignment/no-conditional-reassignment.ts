/**
 * Select a value with a named function instead of declaring a `let` and
 * reassigning it in an `if`:
 *
 * ```ts
 * let status = "inactive";
 * if (account.suspended) {
 *     status = "suspended";
 * } else if (account.active) {
 *     status = "active";
 * }
 * ```
 *
 * should be `const status = resolveStatus(account);`, where
 * `resolveStatus` returns early from each branch.
 *
 * The rule reports a `let` declaration with a single identifier when the
 * statement right after it is an `if` in which every branch, `else if`
 * included, holds a single plain `=` assignment to that variable, and when
 * nothing else in the file writes to it. The declaration needs an initializer,
 * unless the `if` ends with an `else`, so that every branch assigns a value.
 * The report is on the declared identifier.
 *
 * The rule prefers missing a case to reporting mutable state. It does not
 * report:
 * - a variable written anywhere else, such as in a loop, a closure, a second
 *   `if`, or with `+=`, `++` or a destructuring assignment;
 * - a variable read inside the `if`, in its condition or in an assigned
 *   value, such as `x = x + 1`, `x = f(x)` or `if (x < 0) { x = 0; }`;
 * - a branch with any other statement, an empty branch, or an `if` that does
 *   not directly follow the declaration;
 * - `var`, destructuring, several declarators in one declaration, a
 *   definite assignment `let x!: T`, and a declaration that is exported or
 *   not directly in a statement list, such as a `for` initializer;
 * - a declaration without an initializer when the `if` has no final `else`.
 *
 * Writes are found through the scope manager, so a variable of the same name
 * in another scope, shadowing or shadowed, does not count.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noConditionalReassignmentRule: PluginRule = {
	create(context) {
		return {
			VariableDeclaration(node) {
				lint(context, node);
			}
		};
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Select a value with a named function instead of reassigning a variable conditionally."
		},
		messages: {
			conditionalReassignment:
				"Declare `{{name}}` with `const` and select its value in a named function instead of reassigning it in an `if`."
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-conditional-reassignment"
};
