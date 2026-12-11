/**
 * Sort the metadata arrays of `@NgModule`, `@Component` and `@Directive`.
 *
 * By default, only arrays whose order Angular ignores are sorted: an
 * NgModule's `bootstrap`, `declarations`, `entryComponents`, `exports` and
 * `schemas`, a component's `imports` and `schemas`, and the `inputs` and
 * `outputs` of a component or directive. `sortOrderSensitive` adds
 * `providers`, `viewProviders` and an NgModule's `imports`, where the last
 * provider of a token wins, `multi` providers run in array order, and later
 * NgModule imports override the providers and routes of earlier ones.
 * `hostDirectives`, `styles` and `styleUrls` are never sorted: their order is
 * the order the directives run in, or the CSS cascade. `@Pipe` and
 * `@Injectable` have no metadata arrays.
 *
 * Calls, such as `RouterModule.forRoot(routes)` or `provideRouter(routes)`,
 * come first. Within each group, elements sort by code units. An identifier sorts by its name, a call or
 * member access by the identifier it starts from (`RouterModule` for
 * `RouterModule.forRoot(routes)`), a string by its text, and a provider object
 * by its `provide` token. A spread, a hole, or any other element stays in
 * place, and the elements on each side of it are sorted on their own.
 *
 * Autofix swaps elements between their slots, so separators, line breaks and
 * a trailing comma stay. An array with a comment inside it is reported
 * without a fix.
 *
 * Deliberate limitations:
 * - The decorator is recognized by name (`NgModule` or `ng.NgModule`), not by
 *   its import.
 * - Only a metadata object literal written as the first argument is read.
 * - A standalone component's `imports` are treated as order-free, even when an
 *   imported NgModule brings providers.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const sortMetadataArraysRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [{ sortOrderSensitive: false }],
		docs: {
			description: "Sort the metadata arrays of Angular NgModules, components and directives.",
			recommended: true
		},
		fixable: "code",
		messages: {
			unsorted: "Sort the `{{key}}` array of `@{{decorator}}` alphabetically."
		},
		schema: [
			{
				additionalProperties: false,
				properties: {
					sortOrderSensitive: {
						type: "boolean"
					}
				},
				type: "object"
			}
		],
		type: "layout"
	},
	name: "sort-metadata-arrays"
};
