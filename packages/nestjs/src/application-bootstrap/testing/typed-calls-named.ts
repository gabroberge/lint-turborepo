import ts from "typescript";

/** The calls of the function `name` under `root` in a TypeScript tree, as in `name()`, in source order. */
export function typedCallsNamed(root: ts.Node, name: string): ts.CallExpression[] {
	const calls: ts.CallExpression[] = [];
	const visit = (node: ts.Node): void => {
		if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === name) {
			calls.push(node);
		}

		ts.forEachChild(node, visit);
	};

	visit(root);

	return calls;
}
