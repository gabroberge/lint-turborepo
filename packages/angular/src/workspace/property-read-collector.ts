import type { PropertyRead, SafePropertyRead } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

/**
 * Collects the property reads of the template nodes and expressions it
 * visits, safe ones included, each before the reads of its receiver. A
 * rule extends it to collect more, or to leave part of a template out.
 */
export class PropertyReadCollector extends CombinedRecursiveAstVisitor {
	public readonly reads: (PropertyRead | SafePropertyRead)[] = [];

	public override visitPropertyRead(ast: PropertyRead, context: unknown): void {
		this.reads.push(ast);
		super.visitPropertyRead(ast, context);
	}

	public override visitSafePropertyRead(ast: SafePropertyRead, context: unknown): void {
		this.reads.push(ast);
		super.visitSafePropertyRead(ast, context);
	}
}
