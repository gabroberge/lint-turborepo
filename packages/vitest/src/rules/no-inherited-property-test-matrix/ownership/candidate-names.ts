import type { TypeScript } from "@gabroberge/typescript-ast";
import { unwrapExpression } from "@gabroberge/typescript-ast";
import type { SourceFile, Statement, VariableDeclaration } from "typescript";

/** Local class names and imported bindings that might resolve to a class. */
export function candidateNames(ts: TypeScript, source: SourceFile): string[] {
	const names = new Set<string>();

	for (const statement of source.statements) {
		for (const name of [...localClassNames(ts, statement), ...importedNames(ts, statement)]) {
			names.add(name);
		}
	}

	return [...names];
}

function classBindingName(ts: TypeScript, declaration: VariableDeclaration): string | null {
	if (!ts.isIdentifier(declaration.name) || !declaration.initializer) {
		return null;
	}

	if (!ts.isClassExpression(unwrapExpression(ts, declaration.initializer))) {
		return null;
	}

	return declaration.name.text;
}

/** The local names an import declaration binds, except a namespace import. */
function importedNames(ts: TypeScript, statement: Statement): string[] {
	if (!ts.isImportDeclaration(statement) || !statement.importClause) {
		return [];
	}

	const clause = statement.importClause;
	const names: string[] = [];
	if (clause.name) {
		names.push(clause.name.text);
	}

	const named = clause.namedBindings;
	if (named && ts.isNamedImports(named)) {
		names.push(...named.elements.map((specifier) => specifier.name.text));
	}

	return names;
}

/** A named class declaration, or variables initialized with a class expression. */
function localClassNames(ts: TypeScript, statement: Statement): string[] {
	if (ts.isClassDeclaration(statement) && statement.name) {
		return [statement.name.text];
	}

	if (!ts.isVariableStatement(statement)) {
		return [];
	}

	return statement.declarationList.declarations.flatMap((declaration) => classBindingName(ts, declaration) ?? []);
}
