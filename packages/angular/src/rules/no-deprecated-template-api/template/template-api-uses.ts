import type { TmplAstNode } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";
import { ApiUseCollector } from "./api-use-collector";

/** What may use an API in the template nodes, the `track` expression of a `@for` included. */
export function templateApiUses(nodes: readonly TmplAstNode[]): ApiUseCollector {
	const collector = new ApiUseCollector();

	visitTemplate(collector, nodes);

	return collector;
}
