import type { Context, ESTree } from "@oxlint/plugins";
import type ts from "typescript";

export interface TypeServices {
	checker: ts.TypeChecker;
	tsNode: (node: ESTree.Node) => ts.Node;
}

interface NodeMap {
	get: (node: ESTree.Node) => ts.Node;
}

interface ParserServices {
	esTreeNodeToTSNodeMap?: NodeMap;
	program?: ts.Program | null;
}

/**
 * The type checker typescript-eslint hands to rules when the ESLint config
 * sets `parserOptions.projectService` or `project`. Oxlint offers no parser
 * services, so the rule cannot run there.
 */
export function typeServices(context: Context): TypeServices {
	const services = context.sourceCode.parserServices as ParserServices;
	const nodeMap = services.esTreeNodeToTSNodeMap;
	const program = services.program;

	if (nodeMap === undefined || program === undefined || program === null) {
		throw new Error(
			"angular/no-template-method-calls needs type information: lint with ESLint and typescript-eslint, and set parserOptions.projectService or parserOptions.project. Oxlint does not provide type information."
		);
	}

	return {
		checker: program.getTypeChecker(),
		tsNode: (node) => nodeMap.get(node)
	};
}
