/**
 * Name the type of a declaration instead of writing an object type inline:
 * `const user: { id: string }` should use a named type.
 *
 * Checks variable annotations, destructured ones included, and class fields
 * and accessors. An object type anywhere in the type is reported, such as in
 * `{ id: string }[]`. Nested object types are reported once, on the outermost
 * one. Parameters and return types of function types are left to
 * `no-anonymous-parameter-type` and `no-anonymous-return-type`.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noAnonymousDeclarationTypeRule: PluginRule = {
	create(context) {
		return {
			AccessorProperty(node) {
				lint(context, node.typeAnnotation);
			},
			PropertyDefinition(node) {
				lint(context, node.typeAnnotation);
			},
			TSAbstractAccessorProperty(node) {
				lint(context, node.typeAnnotation);
			},
			TSAbstractPropertyDefinition(node) {
				lint(context, node.typeAnnotation);
			},
			VariableDeclarator(node) {
				lint(context, node.id.typeAnnotation);
			}
		};
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Name the type of a declaration instead of writing an object type inline.",
			recommended: true
		},
		messages: {
			anonymousDeclarationType: "Name this declaration type instead of writing an object type inline."
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-anonymous-declaration-type"
};
