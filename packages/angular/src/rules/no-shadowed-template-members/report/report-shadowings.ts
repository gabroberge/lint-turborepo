import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import type { Shadowing } from "../shadowings/shadowing";
import { shadowings } from "../shadowings/shadowings";

/**
 * Report each shadowing declaration on its name. One that holds for only
 * some of the components sharing a template names them.
 */
export function reportShadowings(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, shadowings, (shadowing) => ({
		data: { hides: shadowing.hides ?? "", kind: shadowing.kind, name: shadowing.name },
		messageId: messageIdOf(shadowing),
		span: shadowing.span
	}));
}

function messageIdOf(shadowing: Shadowing): string {
	if (shadowing.hides === null) {
		return "shadowsMember";
	}

	return "shadowsVariable";
}
