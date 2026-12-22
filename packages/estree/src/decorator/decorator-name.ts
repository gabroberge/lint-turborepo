import type { ESTree } from "@oxlint/plugins";

import { namespacedIdentifierName } from "../name/namespaced-identifier-name";
import { unwrapExpression } from "../unwrap/unwrap-expression";
import { decoratorTarget } from "./decorator-target";

/**
 * The name a decorator is written with: `Public` for `@Public`, `@Public()`
 * and `@auth.Public()`, through transparent wrappers. `null` for anything
 * else: a deeper chain (`@a.b.Public()`), computed access, a decorator a call
 * returns (`@create()()`). The name is the one in the file, not the one a
 * module exports it under.
 */
export function decoratorName(decorator: ESTree.Decorator): string | null {
	const target = decoratorTarget(unwrapExpression(decorator.expression));

	return namespacedIdentifierName(unwrapExpression(target));
}
