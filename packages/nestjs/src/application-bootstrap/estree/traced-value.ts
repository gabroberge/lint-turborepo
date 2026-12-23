import type { FunctionNode } from "@gabroberge/oxlint-estree";
import { declaredFunction, startOf, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode, Variable } from "@oxlint/plugins";

import type { Reach } from "../model/reach";
import type { Handoff, ValueTrace } from "../model/value-trace";
import { isNestPackage } from "../policy/is-nest-package";
import type { HandoffOutcome } from "../policy/traced-occurrences";
import { tracedOccurrences } from "../policy/traced-occurrences";
import { calleeIdentityOf } from "./callee-identity-of";
import { heldVariable } from "./held-variable";
import { parameterReads } from "./parameter-reads";
import { registrationsOf } from "./registrations-of";
import { relativeReach } from "./relative-reach";
import { valueUse } from "./value-use";
import { variableReads } from "./variable-reads";

export interface TraceEnvironment {
	/** The linted file, which names its functions in the keys of handoffs. */
	file: string;
	/**
	 * What the function `callee` is imported as does with its parameter at
	 * `index`, or `null` when that function cannot be read.
	 */
	imported: (callee: ESTree.IdentifierReference, index: number) => ValueTrace | null;
	sourceCode: SourceCode;
}

interface FileTree {
	call: ESTree.CallExpression;
	callee: ESTree.Expression;
	fn: FunctionNode;
	node: ESTree.Node;
	target: ESTree.Node;
}

const ESCAPED: HandoffOutcome = { kind: "escaped" };

/**
 * What the code does with the value `occurrences` evaluate to, read from the
 * file: the value is followed through the variables that hold it, through
 * the methods that return it and into the functions nested in the code.
 * Each reach is relative to `anchor`, and the uses inside a function that
 * does not hold `anchor` make a closure.
 *
 * A function of the file the value is handed to is read when its handoff is
 * followed, with its parameter as the value; an imported one is left to
 * `environment.imported`. A function, a static method or a class imported
 * from a `@nestjs/…` package is no handoff and no escape, whether it is
 * called or constructed with the value.
 *
 * Resolves names in scope: call it while visiting.
 */
export function tracedValue(
	environment: TraceEnvironment,
	anchor: ESTree.Node,
	occurrences: readonly ESTree.Node[]
): ValueTrace<ESTree.CallExpression> {
	const { sourceCode } = environment;
	const followed = new Set<Variable>();

	return tracedOccurrences<FileTree>(
		{
			closure: (fn, uses) => ({
				registrations: registrationsOf(sourceCode, anchor, fn),
				trace: tracedValue(environment, fn, uses)
			}),
			handoff: (call, index, reach) => handoffOutcome(environment, call, index, reach),
			isNestClass: (callee) => isNestPackage(calleeIdentityOf(sourceCode, callee)),
			position: (node) => relativeReach(anchor, node),
			result: (call) => tracedValue(environment, call, [call]),
			stored: (target) => storedReads(sourceCode, anchor, followed, target),
			use: valueUse
		},
		occurrences
	);
}

function handoffOutcome(
	environment: TraceEnvironment,
	call: ESTree.CallExpression,
	index: number,
	reach: Reach
): HandoffOutcome {
	const { sourceCode } = environment;
	const callee = unwrapExpression(call.callee);
	const identity = calleeIdentityOf(sourceCode, callee);
	if (isNestPackage(identity)) {
		return { kind: "ignored" };
	}

	if (callee.type !== "Identifier") {
		return ESCAPED;
	}

	const fn = declaredFunction(sourceCode, callee);
	if (fn !== null) {
		return outcomeOf(localHandoff(environment, fn, callee.name, index, reach), false);
	}

	if (identity.kind !== "import") {
		return ESCAPED;
	}

	const imported: Handoff = {
		key: `${identity.source}#${identity.name}`,
		name: callee.name,
		reach,
		read: () => environment.imported(callee, index)
	};

	return outcomeOf(imported, true);
}

function localHandoff(
	environment: TraceEnvironment,
	fn: FunctionNode,
	name: string,
	index: number,
	reach: Reach
): Handoff | null {
	const reads = parameterReads(environment.sourceCode, fn, index);
	if (reads === null) {
		return null;
	}

	return {
		key: `${environment.file}:${startOf(fn)}`,
		name,
		reach,
		read: () => tracedValue(environment, fn, reads)
	};
}

function outcomeOf(handoff: Handoff | null, late: boolean): HandoffOutcome {
	if (handoff === null) {
		return ESCAPED;
	}

	return { handoff, kind: "handoff", late };
}

/** The reads to follow for a value stored in `target`: none for a variable that is already followed. */
function storedReads(
	sourceCode: SourceCode,
	anchor: ESTree.Node,
	followed: Set<Variable>,
	target: ESTree.Node
): ESTree.Node[] | null {
	const variable = heldVariable(sourceCode, target, anchor);
	if (variable === null) {
		return null;
	}

	if (followed.has(variable)) {
		return [];
	}

	followed.add(variable);

	return variableReads(variable);
}
