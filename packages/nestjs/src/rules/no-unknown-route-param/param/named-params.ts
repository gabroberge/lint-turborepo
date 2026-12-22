import { constantString } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { commonDecorator } from "../../../nest-decorator";

export interface NamedParam {
	/** The route parameter the decorator reads. */
	name: string;
	/** The argument of `@Param` that gives the name. */
	node: ESTree.Expression;
}

/**
 * The `@Param("name")` decorators on the parameters of a handler, where the
 * name is a string the file gives. `@Param()` and `@Param("")`, which read
 * the whole parameters object, are left out, as is a name that cannot be
 * read.
 */
export function namedParams(sourceCode: SourceCode, method: ESTree.MethodDefinition): NamedParam[] {
	return method.value.params.flatMap((parameter) => namedParam(sourceCode, parameter.decorators ?? []));
}

function namedParam(sourceCode: SourceCode, decorators: readonly ESTree.Decorator[]): NamedParam[] {
	const [node] = commonDecorator(sourceCode, decorators, "Param")?.arguments ?? [];
	if (node === undefined || node.type === "SpreadElement") {
		return [];
	}

	const name = constantString(sourceCode, node);
	if (name === null || name === "") {
		return [];
	}

	return [{ name, node }];
}
