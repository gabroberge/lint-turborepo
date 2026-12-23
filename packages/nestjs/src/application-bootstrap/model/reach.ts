export interface BranchReach {
	/** How many branches the `if` / `else` chain has. Such a chain ends with an `else`. */
	count: number;
	/** Which branch of the chain holds the code, from 0. */
	index: number;
	kind: "branch";
	/** The offset of the `if` that opens the chain, which tells two chains of a file apart. */
	statement: number;
}

/**
 * Whether a piece of code runs whenever its anchor does. The anchor is the
 * function a value is a parameter of, the creation of the value, or a later
 * use of it the caller chose.
 * - `always`: nothing stands between the two.
 * - `branch`: the code is in one branch of an `if` / `else` chain that always
 *   runs, and under no other condition. Code found in every branch of the
 *   chain always runs.
 * - `conditional`: a condition, a loop, a `catch` or any deeper branching
 *   decides.
 * - `after-exit`: a statement between the anchor and the code may return or
 *   throw first.
 */
export type Reach = BranchReach | PlainReach;

interface PlainReach {
	kind: "after-exit" | "always" | "conditional";
}
