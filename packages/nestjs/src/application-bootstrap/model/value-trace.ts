import type { CalleeIdentity } from "./callee-identity";
import type { Reach } from "./reach";

/** A function nested in the traced code that uses the value it closes over. */
export interface Closure<Call = unknown> {
	/** The calls of the traced code that receive the function. */
	registrations: Registration[];
	/** What the function does with the value, each reach being relative to the function. */
	trace: ValueTrace<Call>;
}

/** A call the value is an argument of, whose function can be looked for. */
export interface Handoff {
	/** Identifies the function, so that one being read is not entered again. */
	key: string;
	/** The function as the call names it. */
	name: string;
	reach: Reach;
	/**
	 * What the function does with the parameter that receives the value.
	 * `null` when the function cannot be read: it has no body in the project,
	 * the parameter is not a plain name, or no TypeScript project holds the file.
	 */
	read: () => ValueTrace | null;
}

export interface MethodCall<Call = unknown> {
	method: string;
	node: Call;
	reach: Reach;
	/**
	 * What the code does with the value the call gives. For a method that
	 * returns the value it is called on, those uses are in the trace as well.
	 */
	result: () => ValueTrace<Call>;
}

/** A call that receives a function, written in place or by its name. */
export interface Registration {
	/** For each argument of the call, the string it always evaluates to, or `null`. */
	arguments: (string | null)[];
	callee: CalleeIdentity;
	reach: Reach;
}

/**
 * What a stretch of code does with one value: the function a value is a
 * parameter of, or the function that creates it. The value is followed
 * through the variables that hold it and through the methods that return it.
 *
 * `Call` is the node of a call, which depends on who read the code. A trace
 * reached through a handoff may come from another reader, so its nodes are
 * `unknown`.
 */
export interface ValueTrace<Call = unknown> {
	/** The methods called on the value. */
	calls: MethodCall<Call>[];
	closures: Closure<Call>[];
	/**
	 * Whether the value leaves the reach of the analysis: returned, exported,
	 * stored in a property or in a variable that cannot be followed, passed
	 * to a function that cannot be looked for, or used in any other expression.
	 */
	escaped: boolean;
	/** The functions that can be read from the same file come first: reading them takes no program. */
	handoffs: Handoff[];
}
