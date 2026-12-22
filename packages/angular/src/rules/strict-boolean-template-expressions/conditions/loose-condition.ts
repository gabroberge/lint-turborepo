import type { TemplateSpan } from "../../../workspace";
import type { ConditionVerdict } from "./condition-verdict";

/** An expression of a template whose truthiness does not make a sound condition. */
export interface LooseCondition {
	/** The falsy values of the expression, as a diagnostic lists them. */
	falsy: string;
	/** Where the linted file writes the expression. */
	span: TemplateSpan;
	/** The type of the expression, as TypeScript prints it. */
	type: string;
	verdict: ConditionVerdict;
}
