import type { Binary, SafeCall, SafeKeyedRead, SafePropertyRead } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

const EQUALITIES: ReadonlySet<string> = new Set(["!=", "!==", "==", "==="]);

/** A read or a call through `?.`. */
export type OptionalChain = SafeCall | SafeKeyedRead | SafePropertyRead;

/**
 * Collects, in visiting order, the operators of the template nodes and
 * expressions it visits whose outcome the types of their operands may
 * decide: the equality comparisons, the `??` operations and the reads and
 * calls through `?.`.
 */
export class OperatorCollector extends CombinedRecursiveAstVisitor {
	public readonly coalescings: Binary[] = [];

	public readonly comparisons: Binary[] = [];

	public readonly optionalChains: OptionalChain[] = [];

	public override visitBinary(ast: Binary, context: unknown): void {
		if (ast.operation === "??") {
			this.coalescings.push(ast);
		}

		if (EQUALITIES.has(ast.operation)) {
			this.comparisons.push(ast);
		}

		super.visitBinary(ast, context);
	}

	public override visitSafeCall(ast: SafeCall, context: unknown): void {
		this.optionalChains.push(ast);
		super.visitSafeCall(ast, context);
	}

	public override visitSafeKeyedRead(ast: SafeKeyedRead, context: unknown): void {
		this.optionalChains.push(ast);
		super.visitSafeKeyedRead(ast, context);
	}

	public override visitSafePropertyRead(ast: SafePropertyRead, context: unknown): void {
		this.optionalChains.push(ast);
		super.visitSafePropertyRead(ast, context);
	}
}
