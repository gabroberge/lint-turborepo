/**
 * Disallow a class in an array of `@Module()` that takes another kind of
 * class. `imports` takes modules, `controllers` controllers and `providers`
 * providers, and TypeScript accepts any class in each. Nest refuses a
 * provider or a controller in `imports` and a class without `@Controller()`
 * in the `controllers` of an HTTP application; it accepts a module or a
 * controller in `providers`, instantiates it as a plain provider, and
 * registers nothing the module declares and no route of the controller.
 *
 * A class has a role for each kind of decorator on its declaration:
 * `@Module()` makes a module, `@Controller()` a controller, and
 * `@Injectable()`, `@Catch()`, a gateway, a resolver, a CQRS handler or a
 * queue processor a provider. Reported, on the entry, a class named in
 * `imports`, `controllers` or `providers`, in `@Module()` or in an object a
 * static method returns for the class, that has at least one role and not
 * the one its array takes. In `imports`, `forwardRef(() => X)` is read as
 * `X`, and a module that is a provider or a controller too is reported as
 * well: Nest refuses it there like any provider or controller, so the
 * message asks to remove the other decorator from the class.
 *
 * When a TypeScript project holds the file, the class is the one the module
 * index of the project gives for the entry, through imports, barrels and
 * re-exports, and its decorators are read where it is declared. The program
 * is asked for once the file shows a `@Module` class with a name in one of
 * the three arrays, never before. Without a project, only a class the file
 * declares itself is read.
 *
 * Nothing is reported for a class without such a decorator, a class of a
 * dependency, a name that resolves to no class, a provider object, a dynamic
 * module call, an entry read through a constant array or a spread, nor, in
 * `controllers` and `providers`, for a class that has the role of its array
 * among others.
 *
 * The suggestion moves the entry to the end of the array that takes it, in
 * the same object, and adds that array when the object does not set it. It
 * is offered when the class has one role, the entry is written as a name
 * directly in an array literal, and the destination is absent or an array
 * literal.
 *
 * Deliberate limitations:
 * - A class with several roles is reported without a suggestion.
 * - A controller that is a provider too is not reported in `providers`,
 *   where its routes are not registered: which of the two it is meant to be
 *   cannot be told.
 * - `forwardRef()` in `controllers` or `providers` is not read, and the
 *   entry behind one in `imports` gets no suggestion.
 * - A decorator built by `applyDecorators` or by a local function gives no
 *   role.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noMisplacedModuleMetadataRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description: "Disallow a class in an array of `@Module()` that takes another kind of class.",
			recommended: true
		},
		hasSuggestions: true,
		messages: {
			controllerAsProvider:
				"`{{name}}` is a controller, and in `providers` its routes are not registered. Move it to `controllers`.",
			misplaced: "`{{name}}` is {{kind}}, not {{expected}}. Move it to `{{target}}`.",
			moduleAsProvider:
				"`{{name}}` is a module, and in `providers` it is instantiated as a plain provider: nothing it declares is registered. Move it to `imports`.",
			moveEntry: "Move `{{name}}` to `{{target}}`.",
			refusedModule:
				"`{{name}}` is a module, but it also carries {{decorators}}, which Nest refuses in `imports` at startup. Remove {{decorators}} from the class.",
			severalRoles: "`{{name}}` is {{kind}}, not {{expected}}. Remove it from `{{array}}`."
		},
		schema: [],
		type: "problem"
	},
	name: "no-misplaced-module-metadata"
};
