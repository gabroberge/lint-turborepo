import type { BindingPipe } from "@angular/compiler";

import type { ComponentFinding, TemplateContext } from "../../../workspace";
import { componentFindings, isAsyncPipe, templatePipes } from "../../../workspace";

/**
 * The pipe expressions that apply the `AsyncPipe` of `@angular/common` in
 * at least one of the template contexts, each located by the name of its
 * pipe. Another pipe named `async` is left out.
 */
export function asyncPipes(contexts: readonly TemplateContext[]): ComponentFinding<BindingPipe>[] {
	return componentFindings(
		contexts,
		(context) => templatePipes(context.nodes).filter((pipe) => isAsyncPipe(context, pipe)),
		(pipe) => pipe.nameSpan
	);
}
