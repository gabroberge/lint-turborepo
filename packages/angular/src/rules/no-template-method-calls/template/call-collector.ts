import type { Call, SafeCall, TmplAstForLoopBlock } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

/**
 * Collects every call of the template nodes and expressions it visits, in
 * visiting order, except the calls of event bindings.
 */
export class CallCollector extends CombinedRecursiveAstVisitor {
	public readonly calls: (Call | SafeCall)[] = [];

	public override visitBoundEvent(): void {
		// Event handlers may call methods.
	}

	public override visitCall(ast: Call, context: unknown): void {
		this.calls.push(ast);
		super.visitCall(ast, context);
	}

	// Angular's visitor skips the `track` expression.
	public override visitForLoopBlock(block: TmplAstForLoopBlock): void {
		super.visitForLoopBlock(block);

		if (block.trackBy !== null) {
			this.visit(block.trackBy);
		}
	}

	public override visitSafeCall(ast: SafeCall, context: unknown): void {
		this.calls.push(ast);
		super.visitSafeCall(ast, context);
	}
}
