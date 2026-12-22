import type { MemberName, Node, StringLiteralLike } from "typescript";

import type { TypeScript } from "../typescript";

/**
 * The names that the property accesses under the node read or write, in the
 * order they are written: the name of `a.name` and `a?.name`, and the
 * string literal of `a["name"]`. An element access with any other key
 * names no property statically and is left out.
 */
export function propertyAccessNames(ts: TypeScript, node: Node): (MemberName | StringLiteralLike)[] {
	const names: (MemberName | StringLiteralLike)[] = [];

	const visit = (child: Node): void => {
		if (ts.isPropertyAccessExpression(child)) {
			names.push(child.name);
		}

		if (ts.isElementAccessExpression(child) && ts.isStringLiteralLike(child.argumentExpression)) {
			names.push(child.argumentExpression);
		}

		ts.forEachChild(child, visit);
	};

	visit(node);

	return names;
}
