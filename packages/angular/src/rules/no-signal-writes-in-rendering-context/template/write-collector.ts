import type { Call, PropertyRead, SafePropertyRead } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

/**
 * Collects, in visiting order, the calls and the member reads that are not
 * called, of the template nodes and expressions it visits, that Angular
 * evaluates to render the template. The handler of an event binding runs
 * when its event fires, and so does the write of a two-way binding: they
 * are left out.
 */
export class WriteCollector extends CombinedRecursiveAstVisitor {
	public readonly calls: Call[] = [];

	public readonly reads: (PropertyRead | SafePropertyRead)[] = [];

	private readonly callees = new Set<unknown>();

	public override visitBoundEvent(): void {
		// A handler is not evaluated to render the template.
	}

	public override visitCall(ast: Call, context: unknown): void {
		this.calls.push(ast);
		this.callees.add(ast.receiver);
		super.visitCall(ast, context);
	}

	public override visitPropertyRead(ast: PropertyRead, context: unknown): void {
		this.collect(ast);
		super.visitPropertyRead(ast, context);
	}

	public override visitSafePropertyRead(ast: SafePropertyRead, context: unknown): void {
		this.collect(ast);
		super.visitSafePropertyRead(ast, context);
	}

	private collect(read: PropertyRead | SafePropertyRead): void {
		if (!this.callees.has(read)) {
			this.reads.push(read);
		}
	}
}
