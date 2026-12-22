import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import { unsafeCalls } from "../calls/unsafe-calls";

/**
 * Report each call that the templates make of a value typed `any`, on its
 * callee. One made of `any` for only some of the components sharing a
 * template file names them.
 */
export function reportUnsafeCalls(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, unsafeCalls, (call) => ({
		messageId: "unsafeCall",
		span: call.span
	}));
}
