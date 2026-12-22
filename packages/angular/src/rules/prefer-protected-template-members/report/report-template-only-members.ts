import type { Context } from "@oxlint/plugins";

import { reportMembers } from "../../../component-members";
import type { TemplateContext } from "../../../workspace";
import { templateOnlyMembers } from "../members/template-only-members";

/** Report each public member that only its component's template uses outside the class, on its name. */
export function reportTemplateOnlyMembers(context: Context, contexts: readonly TemplateContext[]): void {
	reportMembers(context, contexts, templateOnlyMembers, "templateOnlyMember");
}
