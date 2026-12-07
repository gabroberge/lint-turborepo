/**
 * Name the type a function returns instead of writing an object type inline:
 * `function load(): { id: string }` should return a named type.
 *
 * Checks functions, arrow functions, methods, overload declarations and
 * interface method signatures. An object type anywhere in the return type is
 * reported, such as in `Promise<{ id: string }>` or `{ id: string } | null`.
 * Nested object types are reported once, on the outermost one.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noAnonymousReturnTypeRule: PluginRule = {
	create(context) {
		return {
			ArrowFunctionExpression(node) {
				lint(context, node.returnType);
			},
			FunctionDeclaration(node) {
				lint(context, node.returnType);
			},
			FunctionExpression(node) {
				lint(context, node.returnType);
			},
			TSDeclareFunction(node) {
				lint(context, node.returnType);
			},
			TSMethodSignature(node) {
				lint(context, node.returnType);
			}
		};
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Name the return type instead of writing an object type inline.",
			recommended: true
		},
		messages: {
			anonymousReturnType: "Name this return type instead of writing an object type inline."
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-anonymous-return-type"
};
