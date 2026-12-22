/**
 * Disallow `@Inject(X)` on a constructor parameter typed `X`. Nest already
 * reads that token from the `design:paramtypes` metadata TypeScript emits, so
 * the decorator only hides the parameters whose `@Inject()` carries a custom
 * token or a `forwardRef`.
 *
 * Checked in every class that has a decorator. Reported when `Inject` is the
 * `@nestjs/common` export, its one argument is a plain name, and the
 * parameter's type is that name, alone or with type arguments
 * (`@Inject(Repository) repository: Repository<User>`).
 *
 * Nothing is reported for a property, which is injected only when decorated,
 * nor when the file declares the name as something other than a class value:
 * a type-only import, or an interface beside a constant of the same name,
 * where the decorator is what names the token.
 *
 * The suggestion removes the decorator, and the `Inject` specifier when the
 * decorator was its only use. It is offered when the name is a value import
 * or a class declared in the file, not for a name the file does not declare.
 * It is not an autofix: without `emitDecoratorMetadata` every `@Inject()` is
 * needed, and the compiler options are not read.
 *
 * Deliberate limitations:
 * - A value import that the other module declares as an interface and a
 *   constant of the same name is reported, though its `@Inject()` is needed.
 * - A token written as a namespace member (`@Inject(services.UsersService)`)
 *   is not reported.
 * - With two reports in one file, each suggestion sees the other use of
 *   `Inject` and leaves the import.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noRedundantInjectRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "warn",
	meta: {
		docs: {
			description: "Disallow `@Inject(X)` on a constructor parameter whose type is already `X`.",
			recommended: false
		},
		hasSuggestions: true,
		messages: {
			redundantInject:
				"`{{decorator}}` repeats the parameter's type, which Nest already uses as the token when decorator metadata is emitted.",
			removeInject: "Remove `{{decorator}}` (requires `emitDecoratorMetadata`)."
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-redundant-inject"
};
