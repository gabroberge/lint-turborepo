import type { ESTree, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON, nestDecorator } from "../../../nest-decorator";
import { responseInjections } from "../../../response-injection";

const RESPONSE_DECORATORS: ReadonlySet<string> = new Set(["Redirect", "Render", "Sse"]);

/**
 * Whether a handler answers by another way than the value it returns: under
 * `@Redirect()`, `@Render()` or `@Sse()` of `@nestjs/common`, or with a
 * parameter under `@Res()`, `@Response()` or `@Next()`, whatever its
 * `passthrough`, since the status may then be set on the response.
 *
 * Resolves names in scope: call it while visiting.
 */
export function respondsOtherwise(sourceCode: SourceCode, method: ESTree.MethodDefinition): boolean {
	if (method.decorators.some((decorator) => shapesResponse(sourceCode, decorator))) {
		return true;
	}

	return responseInjections(sourceCode, method).length > 0;
}

function shapesResponse(sourceCode: SourceCode, decorator: ESTree.Decorator): boolean {
	const resolved = nestDecorator(sourceCode, decorator);

	return resolved?.package === NEST_COMMON && RESPONSE_DECORATORS.has(resolved.name);
}
