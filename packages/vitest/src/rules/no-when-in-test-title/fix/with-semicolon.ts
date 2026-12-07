/** The statement, ending with a semicolon. */
export function withSemicolon(statement: string): string {
	if (statement.endsWith(";")) {
		return statement;
	}

	return `${statement};`;
}
