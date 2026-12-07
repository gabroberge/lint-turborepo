/**
 * Name the type argument of a call instead of writing an object type inline:
 * `useState<{ id: string }>()` should take a named type.
 *
 * Checks the type arguments of calls, `new` expressions and tagged templates.
 * An object type anywhere in a type argument is reported, such as in
 * `{ id: string }[]`. Nested object types are reported once, on the outermost
 * one. Parameters and return types of function types are left to
 * `no-anonymous-parameter-type` and `no-anonymous-return-type`.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noAnonymousTypeArgumentRule: PluginRule = {
	create(context) {
		return {
			CallExpression(node) {
				lint(context, node.typeArguments);
			},
			NewExpression(node) {
				lint(context, node.typeArguments);
			},
			TaggedTemplateExpression(node) {
				lint(context, node.typeArguments);
			}
		};
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Name the type argument of a call instead of writing an object type inline.",
			recommended: true
		},
		messages: {
			anonymousTypeArgument: "Name this type argument instead of writing an object type inline."
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-anonymous-type-argument"
};
