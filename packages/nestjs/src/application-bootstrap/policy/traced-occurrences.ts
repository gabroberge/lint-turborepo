import type { Reach } from "../model/reach";
import { SELF_RETURNING_METHODS } from "../model/self-returning-methods";
import type { Closure, Handoff, ValueTrace } from "../model/value-trace";

/**
 * What a call the value is an argument of makes of it:
 * - `handoff`: the function can be looked for. A `late` one is listed after
 *   the others, as reading it costs more;
 * - `ignored`: the call neither takes the value away nor says anything of it;
 * - `escaped`: the function cannot be looked for.
 */
export type HandoffOutcome = { handoff: Handoff; kind: "handoff"; late: boolean } | { kind: "escaped" | "ignored" };

/**
 * How one tree is read, whatever its kind of node:
 * - `position` and `use` say where an occurrence of the value stands and
 *   what the code does with it there;
 * - `isNestClass` says whether the class of a `new` comes from a Nest package;
 * - `stored` gives the occurrences to follow for a value stored in
 *   `target`: none when they are already followed, `null` when the target
 *   cannot be followed;
 * - `handoff` says what a call makes of the value as its argument at `index`;
 * - `result` traces what a call gives;
 * - `closure` makes the closure of a function that holds `uses` of the value.
 */
export interface OccurrenceReader<Tree extends TreeNodes> {
	closure: (fn: Tree["fn"], uses: Occurrence<Tree>[]) => Closure<Tree["call"]>;
	handoff: (call: Tree["call"], index: number, reach: Reach) => HandoffOutcome;
	isNestClass: (callee: Tree["callee"]) => boolean;
	position: (node: Occurrence<Tree>) => OccurrencePosition<Tree>;
	result: (call: Tree["call"]) => ValueTrace<Tree["call"]>;
	stored: (target: Tree["target"]) => Occurrence<Tree>[] | null;
	use: (node: Occurrence<Tree>) => OccurrenceUse<Tree>;
}

/** A place where the value is: any node of the tree, a call included. */
type Occurrence<Tree extends TreeNodes> = Tree["call"] | Tree["node"];

/** Where a node stands: in a function of its own, or reached as `reach` says. */
type OccurrencePosition<Tree extends TreeNodes> =
	| { function: Tree["fn"]; kind: "closure" }
	| { kind: "reach"; reach: Reach };

type OccurrenceUse<Tree extends TreeNodes> =
	| { call: Tree["call"]; index: number; kind: "argument" }
	| { call: Tree["call"]; kind: "method"; method: string }
	| { callee: Tree["callee"]; kind: "constructed" }
	| { kind: "escaped" | "none" }
	| { kind: "stored"; target: Tree["target"] };

interface Tracing<Tree extends TreeNodes> {
	late: Handoff[];
	nested: Map<Tree["fn"], Occurrence<Tree>[]>;
	reader: OccurrenceReader<Tree>;
	trace: ValueTrace<Tree["call"]>;
}

/** The kinds of node of one tree: a call, the class of a `new`, a function, any node, and what a value is stored in. */
interface TreeNodes {
	call: unknown;
	callee: unknown;
	fn: unknown;
	node: unknown;
	target: unknown;
}

/**
 * The trace of a value from its `occurrences`, read through `reader`: the
 * walk both readers of a tree share. A method called on the value is a call
 * of the trace, and the value is followed through a method that returns it
 * and through what stores it. The occurrences a function of its own holds
 * make one closure per function. The value escapes as the argument of `new`,
 * unless the class comes from a Nest package.
 */
export function tracedOccurrences<Tree extends TreeNodes>(
	reader: OccurrenceReader<Tree>,
	occurrences: readonly Occurrence<Tree>[]
): ValueTrace<Tree["call"]> {
	const tracing: Tracing<Tree> = {
		late: [],
		nested: new Map(),
		reader,
		trace: { calls: [], closures: [], escaped: false, handoffs: [] }
	};

	for (const occurrence of occurrences) {
		record(tracing, occurrence);
	}

	tracing.trace.handoffs.push(...tracing.late);

	for (const [fn, uses] of tracing.nested) {
		tracing.trace.closures.push(reader.closure(fn, uses));
	}

	return tracing.trace;
}

function record<Tree extends TreeNodes>(tracing: Tracing<Tree>, node: Occurrence<Tree>): void {
	const { reader, trace } = tracing;
	const position = reader.position(node);
	if (position.kind === "closure") {
		tracing.nested.set(position.function, [...(tracing.nested.get(position.function) ?? []), node]);

		return;
	}

	const use = reader.use(node);
	if (use.kind === "escaped" || (use.kind === "constructed" && !reader.isNestClass(use.callee))) {
		trace.escaped = true;
	}

	if (use.kind === "stored") {
		recordStore(tracing, use.target);
	}

	if (use.kind === "method") {
		const { call, method } = use;

		trace.calls.push({ method, node: call, reach: position.reach, result: () => reader.result(call) });
		recordReturned(tracing, method, call);
	}

	if (use.kind === "argument") {
		recordHandoff(tracing, reader.handoff(use.call, use.index, position.reach));
	}
}

function recordHandoff<Tree extends TreeNodes>(tracing: Tracing<Tree>, outcome: HandoffOutcome): void {
	if (outcome.kind === "escaped") {
		tracing.trace.escaped = true;
	}

	if (outcome.kind !== "handoff") {
		return;
	}

	if (outcome.late) {
		tracing.late.push(outcome.handoff);

		return;
	}

	tracing.trace.handoffs.push(outcome.handoff);
}

function recordReturned<Tree extends TreeNodes>(tracing: Tracing<Tree>, method: string, call: Tree["call"]): void {
	if (SELF_RETURNING_METHODS.has(method)) {
		record(tracing, call);
	}
}

function recordStore<Tree extends TreeNodes>(tracing: Tracing<Tree>, target: Tree["target"]): void {
	const occurrences = tracing.reader.stored(target);
	if (occurrences === null) {
		tracing.trace.escaped = true;

		return;
	}

	for (const occurrence of occurrences) {
		record(tracing, occurrence);
	}
}
