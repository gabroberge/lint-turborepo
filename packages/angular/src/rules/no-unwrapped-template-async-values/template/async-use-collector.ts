import type {
	AST,
	Binary,
	Conditional,
	Interpolation,
	PrefixNot,
	TemplateLiteral,
	TmplAstBoundAttribute,
	TmplAstDeferredTrigger,
	TmplAstElement,
	TmplAstIfBlockBranch
} from "@angular/compiler";
import { CombinedRecursiveAstVisitor, TmplAstBoundDeferredTrigger } from "@angular/compiler";

import type { AsyncUse, AsyncUsePosition } from "./async-use";

const OPERAND_OPERATORS = new Set(["%", "*", "**", "+", "-", "/", "<", "<=", ">", ">="]);

/**
 * Collects, in visiting order, where the template nodes and expressions it
 * visits use a value itself: in an interpolation or a template literal, as
 * a condition, or as the operand of an arithmetic or comparison operator.
 * It also collects the bindings of elements, which may bind a value to the
 * element or to an input of a directive.
 */
export class AsyncUseCollector extends CombinedRecursiveAstVisitor {
	public readonly bindings: TmplAstBoundAttribute[] = [];
	public readonly uses: AsyncUse[] = [];

	public override visitBinary(ast: Binary, context: unknown): void {
		if (ast.operation === "&&" || ast.operation === "||") {
			this.use(ast.left, "condition");
		}

		if (OPERAND_OPERATORS.has(ast.operation)) {
			this.use(ast.left, "operand");
			this.use(ast.right, "operand");
		}

		super.visitBinary(ast, context);
	}

	public override visitConditional(ast: Conditional, context: unknown): void {
		this.use(ast.condition, "condition");
		super.visitConditional(ast, context);
	}

	public override visitDeferredTrigger(trigger: TmplAstDeferredTrigger): void {
		if (trigger instanceof TmplAstBoundDeferredTrigger) {
			this.use(trigger.value, "condition");
		}

		super.visitDeferredTrigger(trigger);
	}

	public override visitElement(element: TmplAstElement): void {
		this.bindings.push(...element.inputs);
		super.visitElement(element);
	}

	public override visitIfBlockBranch(block: TmplAstIfBlockBranch): void {
		if (block.expression !== null) {
			this.use(block.expression, "condition");
		}

		super.visitIfBlockBranch(block);
	}

	public override visitInterpolation(ast: Interpolation, context: unknown): void {
		for (const expression of ast.expressions) {
			this.use(expression, "interpolation");
		}

		super.visitInterpolation(ast, context);
	}

	public override visitPrefixNot(ast: PrefixNot, context: unknown): void {
		this.use(ast.expression, "condition");
		super.visitPrefixNot(ast, context);
	}

	public override visitTemplateLiteral(ast: TemplateLiteral, context: unknown): void {
		for (const expression of ast.expressions) {
			this.use(expression, "interpolation");
		}

		super.visitTemplateLiteral(ast, context);
	}

	private use(expression: AST, position: AsyncUsePosition): void {
		this.uses.push({ expression, position });
	}
}
