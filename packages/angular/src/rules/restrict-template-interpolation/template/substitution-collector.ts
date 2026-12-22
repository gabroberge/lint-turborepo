import type { Interpolation, TemplateLiteral } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";

import type { Substitution } from "../substitutions/substitution";

/**
 * Collects, in visiting order, the expressions of the template nodes and
 * expressions it visits whose value is converted to a string: those of a
 * text or attribute interpolation, and the substitutions of a template
 * literal.
 */
export class SubstitutionCollector extends CombinedRecursiveAstVisitor {
	public readonly substitutions: Substitution[] = [];

	public override visitInterpolation(ast: Interpolation, context: unknown): void {
		for (const expression of ast.expressions) {
			this.substitutions.push({ expression, place: "interpolation" });
		}

		super.visitInterpolation(ast, context);
	}

	public override visitTemplateLiteral(ast: TemplateLiteral, context: unknown): void {
		for (const expression of ast.expressions) {
			this.substitutions.push({ expression, place: "template literal" });
		}

		super.visitTemplateLiteral(ast, context);
	}
}
