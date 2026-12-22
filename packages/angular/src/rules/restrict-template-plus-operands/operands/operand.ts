import type { AST } from "@angular/compiler";
import type { PoorStringKind } from "@gabroberge/typescript-ast";

/** What an operand of a `+` is, from the type Angular gives it. */
export interface Operand {
	expression: AST;
	/** Whether the operand is typed `any` and not cast with `$any()`: `+` may add or concatenate it. */
	isAny: boolean;
	/** Whether each value of the operand is a string. */
	isString: boolean;
	/** The kinds of its values that a concatenation converts to a string that is not useful text. */
	poor: ReadonlySet<PoorStringKind>;
	/** The type of the operand, as TypeScript prints it. */
	type: string;
}
