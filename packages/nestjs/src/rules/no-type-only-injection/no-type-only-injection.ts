/**
 * Disallow injecting by a type that is imported type-only. Nest reads the
 * token of a constructor parameter, and of an `@Inject()` property, from the
 * `design:paramtypes` and `design:type` metadata TypeScript emits. For a
 * class imported with `import type { X }` or `import { type X }`, `tsc` emits
 * `Function` instead of the class, so Nest looks for a provider that does not
 * exist and fails at startup.
 *
 * Checked in the classes `isManagedClass` recognizes: every constructor
 * parameter, and every property decorated with a bare `@Inject()`. A site is
 * reported when its annotation is a reference to a type-only import, alone or
 * with type arguments (`Repository<User>` reports `Repository`), or to a
 * member of a type-only namespace import.
 *
 * Nothing is reported when a decorator names the token: `@Inject(token)` with
 * any argument, whatever its value, or a decorator other than `@Inject` and
 * `@Optional` of `@nestjs/common`, such as `@InjectRepository(User)` or a
 * custom one, which is assumed to supply it.
 *
 * The suggestion removes the `type` keyword of the binding. Under
 * `import type { A, B }` the other specifiers take an inline `type`. It is
 * not an autofix: the import may be type-only on purpose, to break an import
 * cycle.
 *
 * Deliberate limitations:
 * - The tsconfig is not read: a project without `emitDecoratorMetadata`,
 *   which injects nothing by type, is reported all the same.
 * - A type that wraps the import (a union, an array, an alias declared in
 *   the file) is not reported.
 * - A `Module` class, and a class registered as a provider without a
 *   decorator, are not checked.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noTypeOnlyInjectionRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description:
				"Disallow injecting by a type that is imported type-only, which leaves Nest without an injection token.",
			recommended: true
		},
		hasSuggestions: true,
		messages: {
			importAsValue: "Import `{{name}}` as a value.",
			typeOnlyInject:
				"`@Inject()` without a token reads the {{target}}'s type, and `{{name}}` is imported as a type. Import it as a value, or pass the token to `@Inject()`.",
			typeOnlyParameter:
				"`{{name}}` is imported as a type, so Nest has no injection token for this parameter. Import it as a value, or name the token with `@Inject()`."
		},
		schema: [],
		type: "problem"
	},
	name: "no-type-only-injection"
};
