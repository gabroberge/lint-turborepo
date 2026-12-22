import type { TmplAstNode } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";
import { MemberCollector } from "./member-collector";
import type { MemberRead } from "./member-read";

/** The members that the template nodes read, the `track` expression of a `@for` included. */
export function templateMembers(nodes: readonly TmplAstNode[]): MemberRead[] {
	const collector = new MemberCollector();

	visitTemplate(collector, nodes);

	return collector.reads;
}
