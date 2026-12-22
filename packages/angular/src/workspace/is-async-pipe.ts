import type { BindingPipe } from "@angular/compiler";
import { isDeclaredInPackage } from "@gabroberge/typescript-ast";

import { compilerCli } from "./compiler-cli";
import type { TemplateContext } from "./compiler/template-context";

/**
 * Whether the pipe a pipe expression of the context applies is the
 * `AsyncPipe` of `@angular/common`. The class is the one Angular resolved
 * the name to: a pipe of the application named `async` is not it.
 */
export function isAsyncPipe(context: TemplateContext, pipe: BindingPipe): boolean {
	const symbol = context.symbolOf(pipe);
	if (symbol?.kind !== compilerCli().SymbolKind.Pipe) {
		return false;
	}

	const pipeClass = context.tsSymbolOf(symbol.classSymbol);
	if (pipeClass?.name !== "AsyncPipe") {
		return false;
	}

	return (pipeClass.declarations ?? []).some((declaration) => isDeclaredInPackage(declaration, "@angular/common"));
}
