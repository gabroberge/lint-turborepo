import type { Context } from "@oxlint/plugins";

import { reportMembers } from "../../../component-members";
import type { TemplateContext } from "../../../workspace";
import { unusedMembers } from "../members/unused-members";

/** Report each private or protected member of the components that nothing uses, on its name. */
export function reportUnusedMembers(context: Context, contexts: readonly TemplateContext[]): void {
	reportMembers(context, contexts, unusedMembers, "unusedMember");
}
