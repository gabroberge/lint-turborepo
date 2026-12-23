/**
 * Disallow a class in the `providers` of several modules. Each module that
 * provides a class has its own instance of it: state kept in the provider
 * is split, and its lifecycle hooks run once per module. It is the usual
 * shortcut for an unresolved dependency, in place of importing the module
 * that exports the provider.
 *
 * Reported, on the entry: a class named in the `providers` of a module, in
 * `@Module()` or in an object a static method returns for the class, when
 * another module of the project names the same class in its `providers`.
 * The class is the one the name is bound to, through imports, aliases,
 * barrels and constant arrays, never a class of the same name.
 *
 * When exactly one of these modules exports the class, that module owns
 * it: it is not reported, and the others are told to import it. When none
 * or several export it, or when the `exports` of one of them cannot be read
 * in full, every one of these modules is reported and names the others.
 *
 * The modules are those of the TypeScript project that holds the file, read
 * from its module index. Nothing is reported for a file no `tsconfig.json`
 * project holds, and the program is asked for once the file shows a
 * `@Module` class with a name in `providers`, never before.
 *
 * Nothing is reported for:
 * - a transient provider, `@Injectable({ scope: Scope.TRANSIENT })`, which
 *   is instantiated for each consumer anyway, nor a class whose scope
 *   cannot be read;
 * - a class whose name `allowedProviders` lists, the name it is declared
 *   or exported under;
 * - a provider object, which is an explicit definition and counts as no
 *   registration of the class it provides or instantiates;
 * - a testing module, which is no `@Module` class;
 * - a class that one module alone names several times, in one array or in
 *   `@Module()` and a returned object, which is one module's registration
 *   and the subject of `no-duplicate-provider-token`.
 *
 * Deliberate limitations:
 * - A module whose `providers` cannot be read hides its registrations, and
 *   an entry read through a constant array or a spread is counted but has
 *   no place to be reported on.
 * - The scope of a class of a package cannot be read from its declaration
 *   file: such a class is reported like a singleton.
 * - A dynamic module is one module, however many times and with whatever
 *   options its static methods are called.
 * - `forwardRef()` in `providers` is not read.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noMultipleProviderRegistrationsRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "warn",
	meta: {
		defaultOptions: [
			{
				allowedProviders: []
			}
		],
		docs: {
			description: "Disallow a class in the `providers` of several modules.",
			recommended: false
		},
		messages: {
			ownedElsewhere:
				"`{{name}}` is also provided by `{{owner}}`, so each module gets its own instance. Import `{{owner}}`, which exports it, instead of providing it again.",
			providedElsewhere:
				"`{{name}}` is also provided by {{modules}}, so each module gets its own instance. Provide it in one module that exports it, and import that module in the others."
		},
		schema: [
			{
				additionalProperties: false,
				properties: {
					allowedProviders: {
						items: {
							type: "string"
						},
						type: "array",
						uniqueItems: true
					}
				},
				type: "object"
			}
		],
		type: "suggestion"
	},
	name: "no-multiple-provider-registrations"
};
