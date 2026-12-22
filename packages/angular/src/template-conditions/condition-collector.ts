import type {
	AST,
	Binary,
	Conditional,
	PrefixNot,
	TmplAstBoundAttribute,
	TmplAstDeferredTrigger,
	TmplAstIfBlockBranch
} from "@angular/compiler";
import { CombinedRecursiveAstVisitor, TmplAstBoundDeferredTrigger } from "@angular/compiler";

/**
 * Collects, in visiting order, the expressions that the template nodes and
 * expressions it visits use as a condition: the condition of an `@if` or an
 * `@else if`, that of a `when` trigger of a `@defer`, the test of a ternary,
 * the operand of `!` and the left operand of `&&` and `||`. It also
 * collects the property bindings, any of which may bind a condition to a
 * directive.
 */
export class ConditionCollector extends CombinedRecursiveAstVisitor {
	public readonly conditions: AST[] = [];

	public readonly inputs: TmplAstBoundAttribute[] = [];

	public override visitBinary(ast: Binary, context: unknown): void {
		if (ast.operation === "&&" || ast.operation === "||") {
			this.conditions.push(ast.left);
		}

		super.visitBinary(ast, context);
	}

	public override visitBoundAttribute(attribute: TmplAstBoundAttribute): void {
		this.inputs.push(attribute);
		super.visitBoundAttribute(attribute);
	}

	public override visitConditional(ast: Conditional, context: unknown): void {
		this.conditions.push(ast.condition);
		super.visitConditional(ast, context);
	}

	public override visitDeferredTrigger(trigger: TmplAstDeferredTrigger): void {
		if (trigger instanceof TmplAstBoundDeferredTrigger) {
			this.conditions.push(trigger.value);
		}

		super.visitDeferredTrigger(trigger);
	}

	public override visitIfBlockBranch(block: TmplAstIfBlockBranch): void {
		if (block.expression !== null) {
			this.conditions.push(block.expression);
		}

		super.visitIfBlockBranch(block);
	}

	public override visitPrefixNot(ast: PrefixNot, context: unknown): void {
		this.conditions.push(ast.expression);
		super.visitPrefixNot(ast, context);
	}
}
