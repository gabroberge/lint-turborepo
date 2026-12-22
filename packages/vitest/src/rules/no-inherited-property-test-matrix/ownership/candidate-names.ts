import { unwrapExpression } from "@gabroberge/typescript-ast";
import type { SourceFile, Statement, VariableDeclaration } from "typescript";
import ts, {
	isClassDeclaration,
	isClassExpression,
	isIdentifier,
	isImportDeclaration,
	isNamedImports,
	isVariableStatement
} from "typescript";

/** Local class names and imported bindings that might resolve to a class. */
export function candidateNames(source: SourceFile): string[] {
	const names = new Set<string>();

	for (const statement of source.statements) {
		for (const name of [...localClassNames(statement), ...importedNames(statement)]) {
			names.add(name);
		}
	}

	return [...names];
}

function classBindingName(declaration: VariableDeclaration): string | null {
	if (!isIdentifier(declaration.name) || !declaration.initializer) {
		return null;
	}

	if (!isClassExpression(unwrapExpression(ts, declaration.initializer))) {
		return null;
	}

	return declaration.name.text;
}

/** The local names an import declaration binds, except a namespace import. */
function importedNames(statement: Statement): string[] {
	if (!isImportDeclaration(statement) || !statement.importClause) {
		return [];
	}

	const clause = statement.importClause;
	const names: string[] = [];
	if (clause.name) {
		names.push(clause.name.text);
	}

	const named = clause.namedBindings;
	if (named && isNamedImports(named)) {
		names.push(...named.elements.map((specifier) => specifier.name.text));
	}

	return names;
}

/** A named class declaration, or variables initialized with a class expression. */
function localClassNames(statement: Statement): string[] {
	if (isClassDeclaration(statement) && statement.name) {
		return [statement.name.text];
	}

	if (!isVariableStatement(statement)) {
		return [];
	}

	return statement.declarationList.declarations.flatMap((declaration) => classBindingName(declaration) ?? []);
}
