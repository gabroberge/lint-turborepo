import type { AST, TmplAstIfBlockBranch, TmplAstTemplate } from "@angular/compiler";
import { CombinedRecursiveAstVisitor, TmplAstBoundAttribute } from "@angular/compiler";

/**
 * The context properties of `NgIf` that hold its condition, a variable read
 * from one being an alias of the condition. `let-current` without a value
 * reads `$implicit`.
 */
const NG_IF_VALUES: ReadonlySet<string> = new Set(["", "$implicit", "ngIf"]);

/**
 * Collects the conditions that a template declares an alias for: that of an
 * `@if` or an `@else if` with `as`, and the value of an `ngIf` binding on a
 * template that declares a variable of its condition, as
 * `*ngIf="user as current"` and `*ngIf="user; let current"` do. Whether the
 * binding is the one of `NgIf` is left to the caller.
 */
export class AliasCollector extends CombinedRecursiveAstVisitor {
	public readonly conditions: AST[] = [];

	public override visitIfBlockBranch(block: TmplAstIfBlockBranch): void {
		if (block.expression !== null && block.expressionAlias !== null) {
			this.conditions.push(block.expression);
		}

		super.visitIfBlockBranch(block);
	}

	public override visitTemplate(template: TmplAstTemplate): void {
		if (template.variables.some((variable) => NG_IF_VALUES.has(variable.value))) {
			for (const binding of [...template.templateAttrs, ...template.inputs]) {
				if (binding instanceof TmplAstBoundAttribute && binding.name === "ngIf") {
					this.conditions.push(binding.value);
				}
			}
		}

		super.visitTemplate(template);
	}
}
