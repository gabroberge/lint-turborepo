/**
 * Name the type of a parameter instead of writing an object type inline:
 * `function save(user: { id: string })` should take a named type.
 *
 * Checks the parameters of functions, arrow functions, methods, overload
 * declarations, method, call and construct signatures, and function and
 * constructor types, such as `type Save = (user: { id: string }) => void`.
 * Destructured parameters, defaults, rest parameters and constructor
 * parameter properties are included. An object type anywhere in the
 * parameter type is reported, such as in `{ id: string }[]`. Nested object
 * types are reported once, on the outermost one.
 *
 * The rule is syntactic: only written parameter types are checked.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noAnonymousParameterTypeRule: PluginRule = {
	create(context) {
		return {
			ArrowFunctionExpression(node) {
				lint(context, node.params);
			},
			FunctionDeclaration(node) {
				lint(context, node.params);
			},
			FunctionExpression(node) {
				lint(context, node.params);
			},
			TSCallSignatureDeclaration(node) {
				lint(context, node.params);
			},
			TSConstructorType(node) {
				lint(context, node.params);
			},
			TSConstructSignatureDeclaration(node) {
				lint(context, node.params);
			},
			TSDeclareFunction(node) {
				lint(context, node.params);
			},
			TSFunctionType(node) {
				lint(context, node.params);
			},
			TSMethodSignature(node) {
				lint(context, node.params);
			}
		};
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Name the parameter type instead of writing an object type inline.",
			recommended: true
		},
		messages: {
			anonymousParameterType: "Name this parameter type instead of writing an object type inline."
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-anonymous-parameter-type"
};
