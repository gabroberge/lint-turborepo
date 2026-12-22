/**
 * Report the `track` expression of a `@for` that gives no key that
 * identifies an item. Angular compares the keys of the rows by identity, so
 * a key that is not the same value for the same item makes it destroy and
 * recreate every row on each change, or keeps every item under one key.
 *
 * It is reported when the value of the whole expression is:
 * - an object literal, an array literal or an arrow function, which is a new
 *   identity each time it is evaluated, as in `track { id: item.id }` and
 *   `track [item.a, item.b]`. The syntax tells it, through parentheses,
 *   either branch of a ternary, the right operand of `&&` and either operand
 *   of `||` and `??`;
 * - a function, a method or a signal that is not called, as in
 *   `track trackById`: the same value for every item. The type Angular gives
 *   the expression tells it.
 *
 * Deliberate limitations:
 * - A literal that is only part of the expression is not reported:
 *   `{ a: 1 }.a` and `ids[item.key]` give a stable value.
 * - A call or a pipe is not judged: its result is not known without its
 *   body. `no-template-method-calls` reports the call.
 * - `any`, `unknown` and a type parameter without a constraint are not
 *   reported as functions.
 * - The `trackBy` of `*ngFor` is not read.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportUnstableTracks } from "./report/report-unstable-tracks";

const NEW_IDENTITY =
	"`@for` compares keys by identity, so every row is destroyed and recreated on each change. Track a primitive key, such as a property that identifies the item, or a string built from several properties.";
const CONSTANT_KEY =
	"it is not called, so every item gets the same key. Call it, or track a property that identifies the item.";

export const noUnstableTrackExpressionRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportUnstableTracks(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description:
				"Disallow a `@for` track expression that is a new object each time, or a function that is not called.",
			recommended: false
		},
		messages: {
			constantKey: `The \`track\` expression is \`{{type}}\`: ${CONSTANT_KEY}`,
			constantKeyInComponents: `The \`track\` expression is \`{{type}}\` in {{components}}: ${CONSTANT_KEY}`,
			newIdentity: `The \`track\` expression gives a new {{kind}} each time it is evaluated. ${NEW_IDENTITY}`,
			newIdentityInComponents: `The \`track\` expression gives a new {{kind}} each time it is evaluated, in {{components}}. ${NEW_IDENTITY}`
		},
		schema: [],
		type: "problem"
	},
	name: "no-unstable-track-expression"
};
