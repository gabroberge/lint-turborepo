import type { TmplAstNode } from "@angular/compiler";

import { DeclarationCollector } from "./declaration-collector";
import type { TemplateDeclaration } from "./template-declaration";

/** The names that the template nodes declare, in the order the template writes them. */
export function templateDeclarations(nodes: readonly TmplAstNode[]): TemplateDeclaration[] {
	const collector = new DeclarationCollector();

	for (const node of nodes) {
		collector.visit(node);
	}

	return collector.declarations;
}
