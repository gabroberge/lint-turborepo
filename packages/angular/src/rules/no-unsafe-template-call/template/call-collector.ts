import type { Call, SafeCall, TaggedTemplateLiteral } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

import type { CallExpression } from "./call";

/** Collects, in visiting order, the calls that the template nodes and expressions it visits make. */
export class CallCollector extends CombinedRecursiveAstVisitor {
	public get calls(): readonly CallExpression[] {
		return this.found;
	}

	private readonly found: CallExpression[] = [];

	public override visitCall(ast: Call, context: unknown): void {
		this.found.push(ast);

		super.visitCall(ast, context);
	}

	public override visitSafeCall(ast: SafeCall, context: unknown): void {
		this.found.push(ast);

		super.visitSafeCall(ast, context);
	}

	public override visitTaggedTemplateLiteral(ast: TaggedTemplateLiteral, context: unknown): void {
		this.found.push(ast);

		super.visitTaggedTemplateLiteral(ast, context);
	}
}
