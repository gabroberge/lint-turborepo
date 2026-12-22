import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON, nestDecorator } from "../../../nest-decorator";
import type { Passthrough } from "../passthrough/passthrough-of";
import { passthroughOf } from "../passthrough/passthrough-of";
import type { ResponseInjection } from "./response-injection";

/**
 * The `@Res()`, `@Response()` and `@Next()` of `@nestjs/common` on the
 * parameters of a handler, in source order. A decorator written without its
 * call, `@Res res`, injects nothing and is left out.
 */
export function responseInjections(sourceCode: SourceCode, method: ESTree.MethodDefinition): ResponseInjection[] {
	return method.value.params.flatMap((parameter) => {
		const decorators = parameter.decorators ?? [];

		return decorators.flatMap((decorator) => injection(sourceCode, decorator, parameterName(parameter)));
	});
}

function injection(sourceCode: SourceCode, decorator: ESTree.Decorator, parameter: string | null): ResponseInjection[] {
	const resolved = nestDecorator(sourceCode, decorator);
	if (resolved?.package !== NEST_COMMON) {
		return [];
	}

	const name = injectionDecorator(resolved.name);
	const call = unwrapExpression(decorator.expression);
	if (name === null || call.type !== "CallExpression") {
		return [];
	}

	return [{ call, decorator: name, parameter, passthrough: injectionPassthrough(name, call) }];
}

function injectionDecorator(name: string): ResponseInjection["decorator"] | null {
	if (name === "Next" || name === "Res" || name === "Response") {
		return name;
	}

	return null;
}

function injectionPassthrough(name: ResponseInjection["decorator"], call: ESTree.CallExpression): Passthrough {
	if (name === "Next") {
		return "off";
	}

	return passthroughOf(call);
}

function parameterName(parameter: ESTree.ParamPattern): string | null {
	if (parameter.type !== "Identifier") {
		return null;
	}

	return parameter.name;
}
