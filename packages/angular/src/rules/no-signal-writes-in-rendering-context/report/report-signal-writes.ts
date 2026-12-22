import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import { signalWrites } from "../writes/signal-writes";

/**
 * Report each signal write that happens while a template renders, on the
 * call or the member read that the template writes. A write that happens in
 * only some of the components sharing a template names them.
 */
export function reportSignalWrites(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, signalWrites, (write) => {
		if (write.member === null) {
			return { data: { call: write.call }, messageId: "directWrite", span: write.span };
		}

		return { data: { call: write.call, member: write.member }, messageId: "writeInMember", span: write.span };
	});
}
