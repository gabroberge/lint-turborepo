import type { BindingPipe } from "@angular/compiler";

import type { ComponentFinding, TemplateContext } from "../../../workspace";
import { componentFindings, isAsyncPipe, templatePipes } from "../../../workspace";

/**
 * The pipe expressions that apply an impure pipe in at least one of the
 * template contexts, each located by the name of its pipe. A pipe Angular
 * did not resolve, or whose purity its package does not tell, is left out,
 * and so is the `AsyncPipe` of `@angular/common`, which `no-async-pipe`
 * judges.
 */
export function impurePipes(contexts: readonly TemplateContext[]): ComponentFinding<BindingPipe>[] {
	return componentFindings(
		contexts,
		(context) => templatePipes(context.nodes).filter((pipe) => isReportedPipe(context, pipe)),
		(pipe) => pipe.nameSpan
	);
}

function isReportedPipe(context: TemplateContext, pipe: BindingPipe): boolean {
	return context.isPurePipe(pipe) === false && !isAsyncPipe(context, pipe);
}
