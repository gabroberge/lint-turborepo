import type { PropertyRead, TmplAstNode } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

class PropertyReadCollector extends CombinedRecursiveAstVisitor {
	public readonly reads: PropertyRead[] = [];

	public override visitPropertyRead(ast: PropertyRead, context: unknown): void {
		this.reads.push(ast);
		super.visitPropertyRead(ast, context);
	}
}

/** The property reads of the template nodes, each before the reads of its receiver. */
export function propertyReads(nodes: readonly TmplAstNode[]): PropertyRead[] {
	const collector = new PropertyReadCollector();

	for (const node of nodes) {
		collector.visit(node);
	}

	return collector.reads;
}
