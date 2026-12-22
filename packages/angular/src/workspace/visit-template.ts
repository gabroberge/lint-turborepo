import type { TmplAstForLoopBlock, TmplAstNode } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

class ForLoopCollector extends CombinedRecursiveAstVisitor {
	public readonly blocks: TmplAstForLoopBlock[] = [];

	public override visitForLoopBlock(block: TmplAstForLoopBlock): void {
		this.blocks.push(block);
		super.visitForLoopBlock(block);
	}
}

/**
 * Visit the template nodes and every expression they bind with `visitor`,
 * then the `track` expression of each `@for`: Angular's visitor skips it.
 */
export function visitTemplate(visitor: CombinedRecursiveAstVisitor, nodes: readonly TmplAstNode[]): void {
	const loops = new ForLoopCollector();

	for (const node of nodes) {
		visitor.visit(node);
		loops.visit(node);
	}

	for (const block of loops.blocks) {
		if (block.trackBy !== null) {
			visitor.visit(block.trackBy);
		}
	}
}
