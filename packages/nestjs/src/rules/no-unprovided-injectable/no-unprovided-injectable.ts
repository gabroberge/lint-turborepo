/**
 * Disallow a provider or a controller that no module of its application
 * registers. An injectable that no module provides cannot be injected: the
 * application stops at startup, in the module of whatever asks for it. A
 * controller that no module lists has no route: each one answers 404.
 *
 * Checked, a named class declaration that is neither abstract nor the
 * default export of its file, decorated with `@Controller()`,
 * `@Injectable()`, `@Resolver()` of `@nestjs/graphql` or
 * `@WebSocketGateway()` of `@nestjs/websockets`.
 *
 * It is registered when the module index of the project shows a module that
 * lists it in `providers` or `controllers`, in `@Module` or in an object a
 * static method returns, by name or behind `forwardRef`, or a provider
 * object that names it as its `provide` token, with `useClass` or with
 * `useExisting`. The class is matched by its declaration, through imports,
 * barrels and constant arrays, never by its name.
 *
 * Reported, on its name, a class that is not registered, when all of this
 * holds:
 * - the project starts an application: one of its files calls a method of
 *   `NestFactory`. The classes of any other project are those of a library,
 *   which the applications of other projects provide;
 * - the entry point of the package that holds the file, as its
 *   `package.json` declares it, does not export the class;
 * - no file of the project refers to the class, or every reference names
 *   its type only, every module of the project could be read, and the class
 *   cannot be a guard, a pipe, an interceptor, a filter, a middleware or a
 *   Passport strategy.
 *
 * A reference hands the class over, and nothing is reported, when it is an
 * argument, an element of an array, a property value, the operand of `new`,
 * the base of a class, an alias, or a specifier that renames it: so are
 * named the class passed to a dynamic module, the one `@UseGuards()`
 * applies, the one a factory builds. The files that import
 * `@nestjs/testing` are test code: their references do not count.
 *
 * The program is asked for once a file declares such a class, and the files
 * of the project are searched for the name of a class only once no module
 * registers it.
 *
 * Deliberate limitations:
 * - A class that application code hands over, without anything registering
 *   it, is not reported. Neither is one a test that does not import
 *   `@nestjs/testing` builds with `new`.
 * - A project without a call of `NestFactory` is never reported, an
 *   application started from another project included.
 * - A default export is not checked, and a class read from a namespace with
 *   a string, `services["ReportsService"]`, is seen as unreferenced.
 * - A package whose entry point is declared with a pattern, or compiled
 *   where no source file can be matched, is not reported.
 * - A class expression is not checked.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noUnprovidedInjectableRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description: "Disallow a provider or a controller that no module of its application registers.",
			recommended: false
		},
		messages: {
			unlisted: "`{{name}}` is not listed in the `controllers` of any module, so its routes are not registered.",
			unprovided:
				"`{{name}}` is not provided by any module, so it cannot be injected. Add it to the `providers` of a module."
		},
		schema: [],
		type: "problem"
	},
	name: "no-unprovided-injectable"
};
