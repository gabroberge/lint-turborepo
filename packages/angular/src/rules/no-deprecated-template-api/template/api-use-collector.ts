import type {
	BindingPipe,
	PropertyRead,
	SafePropertyRead,
	TmplAstBoundAttribute,
	TmplAstBoundEvent,
	TmplAstElement,
	TmplAstTemplate,
	TmplAstTextAttribute
} from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

/**
 * Collects what may use an API in the template nodes and expressions it
 * visits, in visiting order: the attributes, property bindings and event
 * bindings, the elements and templates that directives match, the pipe
 * expressions and the property reads.
 */
export class ApiUseCollector extends CombinedRecursiveAstVisitor {
	public readonly bindings: (TmplAstBoundAttribute | TmplAstBoundEvent | TmplAstTextAttribute)[] = [];

	public readonly hosts: (TmplAstElement | TmplAstTemplate)[] = [];

	public readonly pipes: BindingPipe[] = [];

	public readonly reads: (PropertyRead | SafePropertyRead)[] = [];

	public override visitBoundAttribute(attribute: TmplAstBoundAttribute): void {
		this.bindings.push(attribute);
		super.visitBoundAttribute(attribute);
	}

	public override visitBoundEvent(attribute: TmplAstBoundEvent): void {
		this.bindings.push(attribute);
		super.visitBoundEvent(attribute);
	}

	public override visitElement(element: TmplAstElement): void {
		this.hosts.push(element);
		super.visitElement(element);
	}

	public override visitPipe(ast: BindingPipe, context: unknown): void {
		this.pipes.push(ast);
		super.visitPipe(ast, context);
	}

	public override visitPropertyRead(ast: PropertyRead, context: unknown): void {
		this.reads.push(ast);
		super.visitPropertyRead(ast, context);
	}

	public override visitSafePropertyRead(ast: SafePropertyRead, context: unknown): void {
		this.reads.push(ast);
		super.visitSafePropertyRead(ast, context);
	}

	public override visitTemplate(template: TmplAstTemplate): void {
		this.hosts.push(template);
		super.visitTemplate(template);
	}

	public override visitTextAttribute(attribute: TmplAstTextAttribute): void {
		this.bindings.push(attribute);
		super.visitTextAttribute(attribute);
	}
}
