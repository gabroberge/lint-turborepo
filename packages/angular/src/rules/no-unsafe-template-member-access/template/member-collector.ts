import type { KeyedRead, PropertyRead, SafeKeyedRead, SafePropertyRead } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

import type { MemberRead } from "./member-read";

/** Collects, in visiting order, the members that the template nodes and expressions it visits read. */
export class MemberCollector extends CombinedRecursiveAstVisitor {
	public readonly reads: MemberRead[] = [];

	public override visitKeyedRead(ast: KeyedRead, context: unknown): void {
		this.reads.push(ast);
		super.visitKeyedRead(ast, context);
	}

	public override visitPropertyRead(ast: PropertyRead, context: unknown): void {
		this.reads.push(ast);
		super.visitPropertyRead(ast, context);
	}

	public override visitSafeKeyedRead(ast: SafeKeyedRead, context: unknown): void {
		this.reads.push(ast);
		super.visitSafeKeyedRead(ast, context);
	}

	public override visitSafePropertyRead(ast: SafePropertyRead, context: unknown): void {
		this.reads.push(ast);
		super.visitSafePropertyRead(ast, context);
	}
}
