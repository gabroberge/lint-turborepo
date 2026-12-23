/**
 * Require a decorator on a class that Nest instantiates and whose
 * constructor has parameters. TypeScript emits the `design:paramtypes` of a
 * constructor only for a class with a decorator, or with a decorated
 * constructor parameter. Without it Nest calls the constructor without
 * arguments: the application starts and each parameter is `undefined`.
 *
 * Reported, on its name, a class declaration that has no decorator and
 * extends nothing, whose constructor has at least one parameter and no
 * decorated parameter, and that the module index of the project shows Nest
 * instantiates:
 * - a module names it in `providers` or `controllers`, in `@Module` or in an
 *   object a static method returns;
 * - a provider object of a module names it with `useClass`;
 * - `@UseGuards()`, `@UseInterceptors()`, `@UsePipes()` or `@UseFilters()`
 *   names it on a class a module instantiates, or on one of its methods.
 *
 * The class is matched by its declaration, through imports, barrels and
 * constant arrays, never by its name. The message names one of those places:
 * a module before a decorated class, then the first by name. Nothing is
 * reported in the file of the module.
 *
 * Nothing is reported for a class without constructor parameters, a class
 * that extends another, a class with any decorator, a constructor
 * with at least one decorated parameter, a class used only with
 * `useFactory`, `useValue` or `useExisting`, nor when no `tsconfig.json`
 * project holds the file. The program is asked for once a file has a class
 * without decorator whose constructor has parameters.
 *
 * The suggestion adds `@Injectable()`, or `@Controller()` for a class named
 * in `controllers`, and its import.
 *
 * Deliberate limitations:
 * - A class named only where the index cannot read is not reported: a
 *   call, or an array or a provider object reached through a name that is
 *   not a `const`.
 * - An enhancer passed to a parameter decorator such as `@Body(Pipe)`, or
 *   applied by a decorator the class inherits or composes, is not followed.
 * - A subclass is never reported: Nest injects it according to the
 *   parameter types of the nearest base class that has them. One whose
 *   bases have no decorator either, or whose constructor takes other
 *   parameters than its decorated base, is missed.
 * - Whether the project emits decorator metadata is not read.
 * - A class expression is not checked.
 * - The suggestion does not check that the name of the decorator is free.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const requireInjectableDecoratorRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description:
				"Require a decorator on a class Nest instantiates whose constructor has parameters, which are not injected without one.",
			recommended: true
		},
		hasSuggestions: true,
		messages: {
			addDecorator: "Add `@{{decorator}}()`.",
			undecorated:
				"`{{name}}` {{instantiation}} but has no decorator, so its constructor parameters are not injected and {{parameter}} is `undefined`. Add `@{{decorator}}()`."
		},
		schema: [],
		type: "problem"
	},
	name: "require-injectable-decorator"
};
