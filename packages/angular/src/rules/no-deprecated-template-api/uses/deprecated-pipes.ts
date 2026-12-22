import type { BindingPipe } from "@angular/compiler";

import type { TemplateContext } from "../../../workspace";
import { compilerCli } from "../../../workspace";
import type { DeprecatedUse } from "./deprecated-use";
import { symbolDeprecation } from "./symbol-deprecation";

/**
 * The use of a deprecated pipe by a pipe expression, located by the name of
 * the pipe: its class is deprecated, or else its `transform` method.
 */
export function deprecatedPipes(context: TemplateContext, pipe: BindingPipe): DeprecatedUse[] {
	const symbol = context.symbolOf(pipe);
	if (symbol?.kind !== compilerCli().SymbolKind.Pipe) {
		return [];
	}

	const deprecation = symbolDeprecation(context, symbol.classSymbol) ?? symbolDeprecation(context, symbol);
	if (deprecation === null) {
		return [];
	}

	return [{ api: `The pipe \`${pipe.name}\``, reason: deprecation.reason, span: pipe.nameSpan }];
}
