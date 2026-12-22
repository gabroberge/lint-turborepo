import type { TmplAstBoundAttribute, TmplAstNode } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";

/** Collects, in visiting order, the property bindings of the template nodes it visits, those of a structural directive included. */
class BindingCollector extends CombinedRecursiveAstVisitor {
	public get bindings(): readonly TmplAstBoundAttribute[] {
		return this.found;
	}

	private readonly found: TmplAstBoundAttribute[] = [];

	public override visitBoundAttribute(attribute: TmplAstBoundAttribute): void {
		this.found.push(attribute);

		super.visitBoundAttribute(attribute);
	}
}

/** The property bindings of the template nodes: `[input]`, `[(input)]`, `[class.x]`, `[attr.x]` and the attributes of `*directive`. */
export function templateBindings(nodes: readonly TmplAstNode[]): TmplAstBoundAttribute[] {
	const collector = new BindingCollector();

	visitTemplate(collector, nodes);

	return [...collector.bindings];
}
