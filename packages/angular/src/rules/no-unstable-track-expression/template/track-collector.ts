import type { AST, TmplAstForLoopBlock } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

import { withoutSource } from "../../../workspace";

/** Collects, in visiting order, the `track` expression of each `@for` of the template nodes it visits. */
export class TrackCollector extends CombinedRecursiveAstVisitor {
	public readonly tracks: AST[] = [];

	public override visitForLoopBlock(block: TmplAstForLoopBlock): void {
		if (block.trackBy !== null) {
			this.tracks.push(withoutSource(block.trackBy));
		}

		super.visitForLoopBlock(block);
	}
}
