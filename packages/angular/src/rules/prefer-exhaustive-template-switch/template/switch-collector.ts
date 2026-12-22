import type { TmplAstSwitchBlock } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

/** Collects, in visiting order, the `@switch` blocks of the template nodes it visits, nested ones included. */
export class SwitchCollector extends CombinedRecursiveAstVisitor {
	public readonly blocks: TmplAstSwitchBlock[] = [];

	public override visitSwitchBlock(block: TmplAstSwitchBlock): void {
		this.blocks.push(block);
		super.visitSwitchBlock(block);
	}
}
