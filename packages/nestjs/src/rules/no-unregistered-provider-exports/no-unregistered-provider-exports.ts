/**
 * Disallow an entry of `exports` that the module neither provides nor
 * imports. Nest throws `UnknownExportException` at startup for it.
 *
 * The metadata of a module is the one of `@Module` extended by each object a
 * static method of the class returns for it. An export of the decorator is
 * looked up in the `providers` and `imports` of the decorator and of every
 * such object; an export of a returned object, in those of that object and of
 * the decorator.
 *
 * An export is reported when its token is certain, no entry registers it,
 * and every entry that could is certain: all of `providers`, and all of
 * `imports` unless the token is a string, which is not a module class.
 *
 * When a TypeScript project holds the file, the module is read from the
 * module index of the project: an imported name is the class, the token, the
 * provider object or the array another file declares, and a token is the
 * same from every file. An entry of the index is reported on the element of
 * the module's own arrays it was read from. The program is asked for once
 * the file shows a `@Module` class with an export, never before.
 *
 * Without a project, only what the file establishes is used. A token is then
 * certain for the `provide` of a provider object, a class or a `Symbol(…)`
 * constant declared in the file, a string, and `forwardRef(() => X)` on such
 * a class. A name imported from another file, written alone, is not: it may
 * be bound to a class, but also to a provider object or to a dynamic module.
 *
 * Deliberate limitations:
 * - A call such as `ConfigModule.forRoot()` is unknown in both readings: the
 *   module it returns may be of any class. So an export that is not a string
 *   is not checked beside one in `imports`.
 * - A class that extends another is not checked: Nest reads from the base
 *   class each array its own `@Module` does not set.
 * - An object a static method returns for another class is not checked: Nest
 *   extends the metadata of that class with it.
 * - An export read through a constant array or a spread is not reported.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noUnregisteredProviderExportsRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description: "Disallow an export that the module neither provides nor imports.",
			recommended: true
		},
		messages: {
			unregisteredExport:
				"`{{token}}` is exported but is neither provided nor imported by {{module}}. Add it to `providers`, or remove the export."
		},
		schema: [],
		type: "problem"
	},
	name: "no-unregistered-provider-exports"
};
