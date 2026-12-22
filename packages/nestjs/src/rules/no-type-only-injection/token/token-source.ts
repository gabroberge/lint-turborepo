import type { ESTree, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON, nestDecorator } from "../../../nest-decorator";

/**
 * Where Nest reads the injection token of a site from:
 * - `decorator`: a decorator names it, `@Inject(token)`, or a decorator
 *   that is neither `@Inject` nor `@Optional` and is assumed to;
 * - `inject-type`: `@Inject()` without an argument, which reads the type;
 * - `type`: the type alone.
 */
export type TokenSource = "decorator" | "inject-type" | "type";

/** The token source of a site with these decorators: a naming decorator wins, then a bare `@Inject()`. */
export function tokenSource(sourceCode: SourceCode, decorators: readonly ESTree.Decorator[]): TokenSource {
	const sources = decorators.map((decorator) => decoratorSource(sourceCode, decorator));

	return (
		sources.find((source) => source === "decorator") ?? sources.find((source) => source === "inject-type") ?? "type"
	);
}

function decoratorSource(sourceCode: SourceCode, decorator: ESTree.Decorator): TokenSource {
	const resolved = nestDecorator(sourceCode, decorator);
	if (resolved?.package !== NEST_COMMON) {
		return "decorator";
	}

	if (resolved.name === "Optional") {
		return "type";
	}

	if (resolved.name === "Inject" && resolved.arguments.length === 0) {
		return "inject-type";
	}

	return "decorator";
}
