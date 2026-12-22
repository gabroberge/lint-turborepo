import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { routePaths } from "../path/route-paths";
import type { ControllerOptions } from "./controller-options";
import { objectOptions } from "./object-options";

/**
 * The prefixes and version the arguments of `@Controller` declare: no
 * argument, a path, an array of paths, or an options object. A single
 * argument that cannot be read may be an options object, so its version is
 * unresolved too.
 */
export function declaredOptions(sourceCode: SourceCode, args: readonly ESTree.Argument[]): ControllerOptions {
	const [first] = args;
	if (first === undefined) {
		return { prefixes: routePaths(sourceCode, first), version: null };
	}

	const options = unwrapExpression(first);
	if (options.type === "ObjectExpression") {
		return objectOptions(sourceCode, options);
	}

	const prefixes = routePaths(sourceCode, first);
	if (options.type !== "ArrayExpression" && prefixes.every((prefix) => prefix.kind === "unresolved")) {
		return { prefixes, version: { kind: "unresolved" } };
	}

	return { prefixes, version: null };
}
