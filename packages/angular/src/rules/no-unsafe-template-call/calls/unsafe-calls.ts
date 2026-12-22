import { isUnsafeAny } from "../../../unsafe-any";
import type { TemplateContext } from "../../../workspace";
import { calleeOf } from "../template/call";
import { templateCalls } from "../template/template-calls";
import type { UnsafeCall } from "./unsafe-call";

/** The calls that the nodes of a template context make of a value typed `any`, each on its callee. */
export function unsafeCalls(context: TemplateContext): UnsafeCall[] {
	return templateCalls(context.nodes).flatMap((call) => {
		const callee = calleeOf(call);
		if (!isUnsafeAny(context, callee)) {
			return [];
		}

		return [{ span: { end: callee.sourceSpan.end, start: callee.sourceSpan.start } }];
	});
}
