import type {
	ArrowFunction,
	TmplAstBoundaryBlock,
	TmplAstBoundaryErrorBlock,
	TmplAstDeferredBlock,
	TmplAstDeferredBlockError,
	TmplAstDeferredBlockLoading,
	TmplAstDeferredBlockPlaceholder,
	TmplAstForLoopBlock,
	TmplAstForLoopBlockEmpty,
	TmplAstIfBlockBranch,
	TmplAstLetDeclaration,
	TmplAstReference,
	TmplAstSwitchBlockCaseGroup,
	TmplAstTemplate,
	TmplAstVariable
} from "@angular/compiler";
import { CombinedRecursiveAstVisitor, TmplAstBoundAttribute } from "@angular/compiler";

import type { TemplateSpan } from "../../../workspace";
import { parseSpan } from "../../../workspace";
import { isMemberValue } from "./is-member-value";
import type { DeclarationKind, TemplateDeclaration, TemplateScope } from "./template-declaration";

/**
 * Collects the names that the template nodes and expressions it visits
 * declare, with the scope each is declared in. Scopes follow Angular's:
 * each block and each `<ng-template>` or structural directive opens one,
 * a `#ref` belongs to the scope of the template its element is in, and the
 * parameters of an arrow function are scoped to the arrow.
 */
export class DeclarationCollector extends CombinedRecursiveAstVisitor {
	public readonly declarations: TemplateDeclaration[] = [];

	private scope: TemplateScope = { declared: new Map(), parent: null, repeated: false };

	public override visitArrowFunction(ast: ArrowFunction, context: unknown): void {
		this.inScope(() => {
			for (const parameter of ast.parameters) {
				this.declare("arrow function parameter", parameter.name, parameter.sourceSpan, false);
			}

			super.visitArrowFunction(ast, context);
		});
	}

	public override visitBoundaryBlock(block: TmplAstBoundaryBlock): void {
		this.inScope(() => {
			this.visitAllTemplateNodes(block.children);
		});
		this.visitAllTemplateNodes(block.errorBlocks);
	}

	public override visitBoundaryErrorBlock(block: TmplAstBoundaryErrorBlock): void {
		this.inScope(() => {
			super.visitBoundaryErrorBlock(block);
		});
	}

	public override visitDeferredBlock(block: TmplAstDeferredBlock): void {
		const triggers = [block.hydrateTriggers, block.triggers, block.prefetchTriggers].flatMap((group) =>
			Object.values(group)
		);

		this.visitAllTemplateNodes(triggers);
		this.inScope(() => {
			this.visitAllTemplateNodes(block.children);
		});
		block.placeholder?.visit(this);
		block.loading?.visit(this);
		block.error?.visit(this);
	}

	public override visitDeferredBlockError(block: TmplAstDeferredBlockError): void {
		this.inScope(() => {
			super.visitDeferredBlockError(block);
		});
	}

	public override visitDeferredBlockLoading(block: TmplAstDeferredBlockLoading): void {
		this.inScope(() => {
			super.visitDeferredBlockLoading(block);
		});
	}

	public override visitDeferredBlockPlaceholder(block: TmplAstDeferredBlockPlaceholder): void {
		this.inScope(() => {
			super.visitDeferredBlockPlaceholder(block);
		});
	}

	public override visitForLoopBlock(block: TmplAstForLoopBlock): void {
		this.visit(block.expression);
		this.inScope(() => {
			this.declareVariable("`@for` item", block.item, false);

			for (const variable of block.contextVariables) {
				if (variable.valueSpan !== undefined) {
					this.declareVariable("`@for` alias", variable, false);
				}
			}

			if (block.trackBy !== null) {
				this.visit(block.trackBy);
			}

			this.visitAllTemplateNodes(block.children);
		}, true);
		block.empty?.visit(this);
	}

	public override visitForLoopBlockEmpty(block: TmplAstForLoopBlockEmpty): void {
		this.inScope(() => {
			super.visitForLoopBlockEmpty(block);
		});
	}

	public override visitIfBlockBranch(branch: TmplAstIfBlockBranch): void {
		if (branch.expression !== null) {
			this.visit(branch.expression);
		}

		this.inScope(() => {
			if (branch.expressionAlias !== null) {
				const ownValue =
					branch.expression !== null && isMemberValue(branch.expression, branch.expressionAlias.name);

				this.declareVariable("`@if` alias", branch.expressionAlias, ownValue);
			}

			this.visitAllTemplateNodes(branch.children);
		});
	}

	public override visitLetDeclaration(declaration: TmplAstLetDeclaration): void {
		this.declare(
			"`@let` declaration",
			declaration.name,
			parseSpan(declaration.nameSpan),
			isMemberValue(declaration.value, declaration.name)
		);
		super.visitLetDeclaration(declaration);
	}

	public override visitReference(reference: TmplAstReference): void {
		this.declare("template reference", reference.name, parseSpan(reference.keySpan), false);
	}

	public override visitSwitchBlockCaseGroup(group: TmplAstSwitchBlockCaseGroup): void {
		this.inScope(() => {
			super.visitSwitchBlockCaseGroup(group);
		});
	}

	public override visitTemplate(template: TmplAstTemplate): void {
		this.visitAllTemplateNodes(template.attributes);
		this.visitAllTemplateNodes(template.inputs);
		this.visitAllTemplateNodes(template.outputs);
		this.visitAllTemplateNodes(template.templateAttrs);
		this.visitAllTemplateNodes(template.references);

		this.inScope(() => {
			for (const variable of template.variables) {
				this.declareVariable(
					"template variable",
					variable,
					ownValueOf(template, variable.name, variable.value)
				);
			}

			this.visitAllTemplateNodes(template.children);
		});
	}

	private declare(kind: DeclarationKind, name: string, span: TemplateSpan, ownValue: boolean): void {
		this.declarations.push({ kind, name, ownValue, scope: this.scope, span });

		if (!this.scope.declared.has(name)) {
			this.scope.declared.set(name, kind);
		}
	}

	private declareVariable(kind: DeclarationKind, variable: TmplAstVariable, ownValue: boolean): void {
		this.declare(kind, variable.name, parseSpan(variable.keySpan), ownValue);
	}

	private inScope(visit: () => void, repeated = this.scope.repeated): void {
		const outer = this.scope;

		this.scope = { declared: new Map(), parent: outer, repeated };
		visit();
		this.scope = outer;
	}
}

function ownValueOf(template: TmplAstTemplate, name: string, value: string): boolean {
	const binding = template.templateAttrs.find(
		(attribute): attribute is TmplAstBoundAttribute =>
			attribute instanceof TmplAstBoundAttribute && attribute.name === value
	);

	return value !== "" && binding !== undefined && isMemberValue(binding.value, name);
}
