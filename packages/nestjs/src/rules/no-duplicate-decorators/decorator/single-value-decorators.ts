import { decoratorTarget, namespacedIdentifierName, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { httpMethodFromDecoratorName } from "../../../controller-routes";
import { NEST_COMMON, nestDecorator } from "../../../nest-decorator";
import { HTTP_METHOD_GROUP } from "./http-method-group";

export interface SingleValueDecorator {
	/** Two decorators of one origin and one group store the same value on their target. */
	group: string;
	node: ESTree.Decorator;
	/** `default` for the built-in list, bound to its `@nestjs/common` import; `configured` for a name of the option. */
	origin: "configured" | "default";
	/** The decorator as written, without its arguments: `Get`, `nest.Get`. */
	text: string;
}

const DEFAULT_DECORATORS: ReadonlySet<string> = new Set([
	"Catch",
	"Controller",
	"Global",
	"HttpCode",
	"Injectable",
	"Module",
	"Redirect",
	"Render",
	"Sse",
	"Version"
]);

/**
 * Those of `decorators` that store a single value, in source order. The
 * built-in ones are recognized by their `@nestjs/common` import and grouped by
 * exported name, the HTTP method decorators in one group. Any other decorator
 * is kept when the name it is written with, `Roles` in `@Roles()` and in
 * `@decorators.Roles()`, is one of `additional`.
 */
export function singleValueDecorators(
	sourceCode: SourceCode,
	decorators: readonly ESTree.Decorator[],
	additional: readonly string[]
): SingleValueDecorator[] {
	return decorators.flatMap((node): SingleValueDecorator[] => {
		const target = unwrapExpression(decoratorTarget(unwrapExpression(node.expression)));
		const text = sourceCode.getText(target);

		const group = defaultGroup(sourceCode, node);
		if (group !== null) {
			return [{ group, node, origin: "default", text }];
		}

		const name = namespacedIdentifierName(target);
		if (name === null || !additional.includes(name)) {
			return [];
		}

		return [{ group: name, node, origin: "configured", text }];
	});
}

function defaultGroup(sourceCode: SourceCode, decorator: ESTree.Decorator): string | null {
	const resolved = nestDecorator(sourceCode, decorator);
	if (resolved?.package !== NEST_COMMON) {
		return null;
	}

	if (httpMethodFromDecoratorName(resolved.name) !== null) {
		return HTTP_METHOD_GROUP;
	}

	if (DEFAULT_DECORATORS.has(resolved.name)) {
		return resolved.name;
	}

	return null;
}
