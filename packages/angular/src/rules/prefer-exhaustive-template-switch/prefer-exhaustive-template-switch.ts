/**
 * Report a `@switch` over a finite set of values that has no `@case` for
 * each of them and no `@default` for the rest. Such a block renders nothing
 * for the value it misses, and keeps compiling when a member is added to
 * the type.
 *
 * The set is finite when the type of the expression, as Angular's
 * type-checking of the template gives it, is a union of string, number and
 * bigint literals, an enum, or `boolean`, with `null` and `undefined` where
 * the type has them. The cases are checked against the type itself, so a
 * signal read as `@switch (status())` is covered, where `@default never;`
 * is not: the compiler's check relies on narrowing, which a call does not
 * give.
 *
 * The rule has no option and no fix.
 *
 * Deliberate limitations:
 * - A `@default` of any form, `@default never;` included, says what happens
 *   to the rest: the switch is not reported. `@default never;` stays the
 *   compiler's own check.
 * - An open type, as `string`, `number`, an object, `any`, `unknown` or a
 *   type parameter, is not concerned.
 * - A `@case` whose type is not exactly one unit type, as a `string`
 *   variable or a union of literals, may match any value: the switch is
 *   not reported.
 * - `[ngSwitch]` is not checked.
 */
import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportUnhandledSwitches } from "./report/report-unhandled-switches";

const ADVICE = "add a `@case` for each, or a `@default` for the rest.";

export const preferExhaustiveTemplateSwitchRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportUnhandledSwitches(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description:
				"Require a `@switch` over a finite set of values to handle each of them or to have a `@default`.",
			recommended: false
		},
		messages: {
			unhandled: `The \`@switch\` on \`{{type}}\` has no \`@case\` for {{members}}: ${ADVICE}`,
			unhandledInComponents: `The \`@switch\` on \`{{type}}\` has no \`@case\` for {{members}} in {{components}}: ${ADVICE}`
		},
		schema: [],
		type: "suggestion"
	},
	name: "prefer-exhaustive-template-switch"
};
