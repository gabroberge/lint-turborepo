import type { ESTree } from "@oxlint/plugins";

import { statementList } from "./statement-list";

/** The statement right after `statement` in its statement list, if any. */
export function followingStatement(statement: ESTree.Statement): ESTree.Node | undefined {
	const statements = statementList(statement.parent);

	const index = statements.indexOf(statement);
	if (index === -1) {
		return undefined;
	}

	return statements[index + 1];
}
