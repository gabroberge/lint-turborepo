/**
 * Disallow a factory provider whose parameters and `inject` tokens do not
 * match by position. Nest passes `undefined` to a parameter without a token,
 * and still resolves a token no parameter receives.
 *
 * Checked on a provider object with `provide`, a `useFactory` written in
 * place as an arrow function or a function expression, and an `inject` that
 * is an array literal or is absent, which is an empty list. The object is
 * found in the `providers` array of `@Module`, in the one of each object a
 * static method of the module class returns for it, and in a variable
 * annotated `Provider`, `FactoryProvider` or an array of one of them.
 * `{ token, optional }` is one position.
 *
 * Nothing is reported for a parameter with a default value, a factory with a
 * rest parameter, a factory defined elsewhere, or an `inject` that is
 * computed or has a spread.
 *
 * Deliberate limitations:
 * - Whether a token matches the type of its parameter is not checked.
 * - The provider type is recognized by its name, not by its import.
 * - A provider object written anywhere else is not checked: an argument of
 *   `Test.createTestingModule`, the value a function returns, the `providers`
 *   of another module's dynamic metadata.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noMismatchedFactoryInjectRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description: "Disallow a factory provider whose parameters and `inject` tokens do not match by position.",
			recommended: true
		},
		messages: {
			missingToken:
				"{{parameter}} has no token in `inject`, so the factory receives `undefined`. Add its token at index {{index}}.",
			unusedToken:
				"`{{token}}`, at index {{index}} of `inject`, is resolved for this factory, which has no parameter to receive it. Remove it from `inject`."
		},
		schema: [],
		type: "problem"
	},
	name: "no-mismatched-factory-inject"
};
