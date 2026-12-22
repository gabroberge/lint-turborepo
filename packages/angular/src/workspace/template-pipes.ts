import type { BindingPipe, TmplAstNode } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

import { visitTemplate } from "./visit-template";

class PipeCollector extends CombinedRecursiveAstVisitor {
	public readonly pipes: BindingPipe[] = [];

	public override visitPipe(ast: BindingPipe, context: unknown): void {
		this.pipes.push(ast);
		super.visitPipe(ast, context);
	}
}

/** Every pipe expression of the template nodes: one per pipe a chain applies, the last applied first. */
export function templatePipes(nodes: readonly TmplAstNode[]): BindingPipe[] {
	const collector = new PipeCollector();

	visitTemplate(collector, nodes);

	return collector.pipes;
}
