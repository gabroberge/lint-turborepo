import type { TmplAstElement, TmplAstNode, TmplAstTemplate } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

import { visitTemplate } from "../../../workspace";

/** An element, or an `<ng-template>`: what writes static attributes a directive may match. */
export type DirectiveHost = TmplAstElement | TmplAstTemplate;

class HostCollector extends CombinedRecursiveAstVisitor {
	public readonly hosts: DirectiveHost[] = [];

	public override visitElement(element: TmplAstElement): void {
		this.hosts.push(element);
		super.visitElement(element);
	}

	public override visitTemplate(template: TmplAstTemplate): void {
		if (template.tagName === "ng-template") {
			this.hosts.push(template);
		}

		super.visitTemplate(template);
	}
}

/**
 * The elements and `<ng-template>`s of the template nodes, in the order
 * they are written. The template that a structural directive such as
 * `*ngIf` creates is left out: its element is given.
 */
export function directiveHosts(nodes: readonly TmplAstNode[]): DirectiveHost[] {
	const collector = new HostCollector();

	visitTemplate(collector, nodes);

	return collector.hosts;
}
