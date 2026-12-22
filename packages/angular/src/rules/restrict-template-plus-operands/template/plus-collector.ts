import type { Binary } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

/** Collects, in visiting order, the `+` operations of the template nodes and expressions it visits. */
export class PlusCollector extends CombinedRecursiveAstVisitor {
	public readonly pluses: Binary[] = [];

	public override visitBinary(ast: Binary, context: unknown): void {
		if (ast.operation === "+") {
			this.pluses.push(ast);
		}

		super.visitBinary(ast, context);
	}
}
