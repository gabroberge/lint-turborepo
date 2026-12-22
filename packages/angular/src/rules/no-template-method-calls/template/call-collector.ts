import type { Call, SafeCall } from "@angular/compiler";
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

	public override visitSafeCall(ast: SafeCall, context: unknown): void {
		this.calls.push(ast);
		super.visitSafeCall(ast, context);
	}
}
