import type { TmplAstNode, TmplAstSwitchBlock } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";
import { SwitchCollector } from "./switch-collector";

/** The `@switch` blocks of the template nodes, in visiting order. */
export function templateSwitches(nodes: readonly TmplAstNode[]): TmplAstSwitchBlock[] {
	const collector = new SwitchCollector();

	visitTemplate(collector, nodes);

	return collector.blocks;
}
