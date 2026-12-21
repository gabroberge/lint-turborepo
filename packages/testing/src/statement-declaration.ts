import ts from "typescript";

/**
 * The declaration a statement makes under `name`: one declarator of a
 * variable statement, or a class, function, interface or type alias.
 */
export function statementDeclaration(statement: ts.Statement, name: string): ts.Node | undefined {
	if (ts.isVariableStatement(statement)) {
		return statement.declarationList.declarations.find(
			(declaration) => ts.isIdentifier(declaration.name) && declaration.name.text === name
		);
	}

	if (
		(ts.isClassDeclaration(statement) ||
			ts.isFunctionDeclaration(statement) ||
			ts.isInterfaceDeclaration(statement) ||
			ts.isTypeAliasDeclaration(statement)) &&
		statement.name?.text === name
	) {
		return statement;
	}

	return undefined;
}
