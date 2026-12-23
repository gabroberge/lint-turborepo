/**
 * Disallow injecting by a type for which TypeScript emits no class. Nest
 * reads the token of a constructor parameter, and of an `@Inject()` property,
 * from the `design:paramtypes` and `design:type` metadata. `tsc` writes the
 * class there only when the annotation is a reference to a name declared as
 * a class; anything else gives `Object`, `Number`, `Array` and the like, and
 * Nest fails at startup without naming the type.
 *
 * Checked in the classes `isManagedClass` recognizes: every constructor
 * parameter without a decorator, with `@Optional()` alone or with a bare
 * `@Inject()`, and every property under a bare `@Inject()`. The rule decides
 * from the form of the annotation, as the compiler does, and asks the type
 * checker one thing: what the name of a type reference is declared as.
 *
 * Reported: a reference to an interface or to a type alias, whatever the
 * alias stands for; a union or an intersection; a primitive, a literal, a
 * function, an object literal, an array or a tuple type; `any`, `unknown`;
 * a missing annotation.
 *
 * Nothing is reported when a decorator names the token: `@Inject(token)`, or
 * a decorator other than `@Inject` and `@Optional` of `@nestjs/common`, which
 * is assumed to supply one.
 *
 * The rule reports only in a `tsconfig.json` project that enables both
 * `emitDecoratorMetadata` and `experimentalDecorators`. It says nothing when
 * `emitDecoratorMetadata` is `false`, when the options do not say, and when
 * no project holds the file: another compiler may emit the metadata. The
 * program is asked for once a managed class has a site to check.
 *
 * Deliberate limitations:
 * - A class beside `null` or `undefined` is not reported: `tsc` emits
 *   `Object` for it under `strictNullChecks` and the class without.
 * - A name the checker cannot resolve, and a name a value also declares,
 *   such as an enum or a constant beside an interface, are not reported.
 * - A type-only import is left to `no-type-only-injection`.
 * - A rest parameter is not checked.
 * - A managed class the application builds itself with `new` is reported
 *   all the same.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noUninjectableParameterRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description:
				"Disallow injecting by a type that is not a class, which leaves Nest without an injection token.",
			recommended: true
		},
		messages: {
			uninjectableInject: "{{cause}}, so `@Inject()` without a token has nothing to read. {{remedy}}",
			uninjectableParameter: "{{cause}}, so Nest has no injection token for this parameter. {{remedy}}"
		},
		schema: [],
		type: "problem"
	},
	name: "no-uninjectable-parameter"
};
