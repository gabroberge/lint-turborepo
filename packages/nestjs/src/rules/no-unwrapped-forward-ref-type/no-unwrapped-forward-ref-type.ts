/**
 * Disallow typing a constructor parameter or a property as the class its
 * `@Inject(forwardRef(() => X))` defers. The `forwardRef()` defers the token,
 * but the type `X` is still emitted as `design:paramtypes` or `design:type`
 * metadata and read when the class is defined. When the two files import each
 * other, the one evaluated first then reads the other's class before it is
 * initialized and the application fails to load with a `ReferenceError`.
 *
 * That happens in an ES module build, and in any build compiled with SWC. A
 * CommonJS build compiled with `tsc` reads `undefined` there and starts. The
 * build is not visible from the file, which is why the rule is outside
 * `recommended`.
 *
 * Reported when `Inject` and `forwardRef` are the `@nestjs/common` exports,
 * the callback only returns a plain name, the annotation is that name, alone
 * or with type arguments, and the name is bound to a value import. Any other
 * annotation is accepted, a wrapper alias such as `WrapperType<X>` included.
 *
 * Deliberate limitations:
 * - Both sides of a cycle are reported, though only the file evaluated first
 *   fails.
 * - A class declared in the same file, and a namespace member
 *   (`services.X`), are not reported.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

export const noUnwrappedForwardRefTypeRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description: "Disallow typing a `forwardRef()` injection as the class it defers.",
			recommended: false
		},
		messages: {
			unwrappedType:
				"The type `{{name}}` is emitted as decorator metadata and can be read before its module has initialized, in an ES module build or one compiled with SWC. Wrap it in a type alias, `WrapperType<{{name}}>`, so that only the `forwardRef()` refers to the class."
		},
		schema: [],
		type: "problem"
	},
	name: "no-unwrapped-forward-ref-type"
};
