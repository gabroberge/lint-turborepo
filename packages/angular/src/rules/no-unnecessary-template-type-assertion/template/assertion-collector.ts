import type { NonNullAssert } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

/** Collects, in visiting order, the non-null assertions of the template nodes and expressions it visits. */
export class AssertionCollector extends CombinedRecursiveAstVisitor {
	public readonly assertions: NonNullAssert[] = [];

	public override visitNonNullAssert(ast: NonNullAssert, context: unknown): void {
		this.assertions.push(ast);
		super.visitNonNullAssert(ast, context);
	}
}
