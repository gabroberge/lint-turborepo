import type { ESTree } from "@oxlint/plugins";

export interface FactoryMismatches<Token> {
	/** The parameters without a default value that no token fills, in order. */
	parameters: UnfilledParameter[];
	/** The tokens no parameter receives, in order. */
	tokens: UnreceivedToken<Token>[];
}

export interface UnfilledParameter {
	index: number;
	node: ESTree.ParamPattern;
}

export interface UnreceivedToken<Token> {
	index: number;
	token: Token;
}

/**
 * Where the parameters of a factory and the tokens of its `inject` do not
 * match by position. A rest parameter receives every remaining token, so a
 * factory that has one matches any list.
 */
export function factoryMismatches<Token>(
	parameters: readonly ESTree.ParamPattern[],
	tokens: readonly Token[]
): FactoryMismatches<Token> {
	if (parameters.some((parameter) => parameter.type === "RestElement")) {
		return { parameters: [], tokens: [] };
	}

	const positioned = parameters.map((node, index) => ({ index, node }));
	const injected = tokens.map((token, index) => ({ index, token }));

	return {
		parameters: positioned.filter(({ index, node }) => index >= tokens.length && node.type !== "AssignmentPattern"),
		tokens: injected.filter(({ index }) => index >= parameters.length)
	};
}
