import type { TemplateSpan } from "../../../workspace";
import type { AsyncUsePosition } from "../template/async-use";
import type { AsyncKind } from "./async-kind";

/** An expression of a template that holds an observable or a promise where the template uses its value. */
export interface AsyncValue {
	kind: AsyncKind;
	position: AsyncUsePosition;
	/** Where the linted file writes the expression. */
	span: TemplateSpan;
	/** The type of the expression, as TypeScript prints it. */
	type: string;
}
