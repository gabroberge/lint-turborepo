/**
 * Disallow `new` in instance field initializers of NestJS-managed classes:
 * `private readonly repository = new CustomerRepository()` should be
 * injected through the constructor instead.
 *
 * A class is managed when one of its decorators resolves, through lexical
 * scope, to an import from the module that exports it: `Controller`,
 * `Injectable` and `Catch` from `@nestjs/common`, `WebSocketGateway` from
 * `@nestjs/websockets`, `Resolver` from `@nestjs/graphql`, `CommandHandler`,
 * `QueryHandler` and `EventsHandler` from `@nestjs/cqrs`, and `Processor` from
 * `@nestjs/bullmq` or `@nestjs/bull`. Named, aliased and namespace imports
 * are recognized wherever the import is written in the file.
 *
 * Only the initializer of an instance field or accessor is checked. A `new`
 * wrapped in `as`, `!`, `satisfies`, a type assertion or parentheses counts,
 * since those wrappers do not change the value.
 *
 * `allowedClasses` lists class names that may be instantiated, such as
 * `Logger`. It matches an identifier callee or a single-level namespace
 * member, so allowing `Logger` also allows `new nest.Logger()` without
 * checking where `nest` is imported from. Computed access
 * (`new nest["Logger"]()`) and deeper chains (`new a.b.Logger()`) stay
 * reported.
 *
 * Deliberate limitations:
 * - A same-named decorator from another module, a local definition, or a
 *   declaration that shadows the import or namespace around the class does
 *   not make a class managed. Neither does a class registered as a provider
 *   without a decorator.
 * - Static fields, method and constructor bodies, parameter defaults and
 *   static blocks are not checked.
 * - A `new` nested inside the initializer is ignored: an arrow function body,
 *   a call argument, a conditional, an array or an object.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noManualFieldInstantiationRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [
			{
				allowedClasses: []
			}
		],
		docs: {
			description:
				"Disallow `new` in instance field initializers of NestJS-managed classes, so dependencies are injected.",
			recommended: false
		},
		messages: {
			manualInstantiation:
				"Inject this dependency through the constructor instead of instantiating it in a field initializer."
		},
		schema: [
			{
				additionalProperties: false,
				properties: {
					allowedClasses: {
						description: "Class names that may be instantiated with `new` in a field initializer.",
						items: { minLength: 1, type: "string" },
						type: "array",
						uniqueItems: true
					}
				},
				type: "object"
			}
		],
		type: "suggestion"
	},
	name: "no-manual-field-instantiation"
};
