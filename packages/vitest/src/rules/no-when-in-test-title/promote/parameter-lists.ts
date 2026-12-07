import type { FunctionNode } from "@gabroberge/oxlint-estree";

export interface ParameterLists {
	describeParams: string;
	innerParams: string;
}

/**
 * Parameter lists after a dataset moves to `describe`. `.each` takes every
 * parameter on the suite. `.for` takes only the row; later parameters stay
 * on the test because Vitest passes `TestContext` there.
 */
export function parameterLists(
	source: string,
	callback: FunctionNode,
	factoryName: "each" | "for"
): ParameterLists | null {
	if (callback.params.length === 0) {
		return { describeParams: "()", innerParams: "()" };
	}

	const firstParam = callback.params[0];
	const lastParam = callback.params.at(-1);
	if (firstParam === undefined || lastParam === undefined) {
		return null;
	}

	if (factoryName === "each") {
		return { describeParams: `(${source.slice(firstParam.range[0], lastParam.range[1])})`, innerParams: "()" };
	}

	const describeParams = `(${source.slice(firstParam.range[0], firstParam.range[1])})`;
	const innerFirst = callback.params[1];
	if (innerFirst === undefined) {
		return { describeParams, innerParams: "()" };
	}

	return {
		describeParams,
		innerParams: `(${source.slice(innerFirst.range[0], lastParam.range[1])})`
	};
}
