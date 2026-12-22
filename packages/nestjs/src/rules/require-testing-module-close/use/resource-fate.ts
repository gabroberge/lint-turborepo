import type { ESTree, SourceCode, Variable } from "@oxlint/plugins";

import { valueUse } from "./value-use";

export interface ResourceFate {
	/** The calls that close the resource, in the order the analysis meets them. */
	closes: ESTree.CallExpression[];
	/** The variable to close it through: the one that holds what was last derived from it. */
	name: string | null;
	/** Whether the resource leaves the reach of the analysis somewhere. */
	released: boolean;
}

interface Tracking {
	closingNames: ReadonlySet<string>;
	followed: Set<Variable>;
	sourceCode: SourceCode;
}

/**
 * What the file does with the testing module `creation` gives: the result of
 * the call is followed through the variables that hold it, wherever they are
 * read, and through the applications created from it, which close it too.
 *
 * Resolves names in scope: call it while visiting.
 */
export function resourceFate(
	sourceCode: SourceCode,
	creation: ESTree.CallExpression,
	closingNames: ReadonlySet<string>
): ResourceFate {
	return fateOf({ closingNames, followed: new Set(), sourceCode }, creation);
}

function fateOf(tracking: Tracking, node: ESTree.Node): ResourceFate {
	const use = valueUse(tracking.sourceCode, node, tracking.closingNames);

	if (use.kind === "closed") {
		return { closes: [use.call], name: null, released: false };
	}

	if (use.kind === "derived") {
		return fateOf(tracking, use.call);
	}

	if (use.kind === "stored") {
		return variableFate(tracking, use.variable);
	}

	return { closes: [], name: null, released: use.kind === "released" };
}

function variableFate(tracking: Tracking, variable: Variable): ResourceFate {
	if (tracking.followed.has(variable)) {
		return { closes: [], name: null, released: false };
	}

	tracking.followed.add(variable);

	const fates = variable.references
		.filter((reference) => reference.isRead())
		.map((reference) => fateOf(tracking, reference.identifier));

	return {
		closes: fates.flatMap((fate) => fate.closes),
		name: fates.findLast((fate) => fate.name !== null)?.name ?? variable.name,
		released: fates.some((fate) => fate.released)
	};
}
