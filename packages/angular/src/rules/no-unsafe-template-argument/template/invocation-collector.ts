import type { BindingPipe, Call, SafeCall } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

import type { Invocation } from "./invocation";
import { callInvocation, pipeInvocation } from "./invocation";

/** Collects, in visiting order, the calls and the pipe expressions that the template nodes and expressions it visits make. */
export class InvocationCollector extends CombinedRecursiveAstVisitor {
	public get invocations(): readonly Invocation[] {
		return this.found;
	}

	private readonly found: Invocation[] = [];

	public override visitCall(ast: Call, context: unknown): void {
		this.found.push(callInvocation(ast));

		super.visitCall(ast, context);
	}

	public override visitPipe(ast: BindingPipe, context: unknown): void {
		this.found.push(pipeInvocation(ast));

		super.visitPipe(ast, context);
	}

	public override visitSafeCall(ast: SafeCall, context: unknown): void {
		this.found.push(callInvocation(ast));

		super.visitSafeCall(ast, context);
	}
}
