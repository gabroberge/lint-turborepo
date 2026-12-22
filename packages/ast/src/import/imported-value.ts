import type { Declaration, ImportClause, ImportDeclaration, Node, TypeChecker } from "typescript";

import type { TypeScript } from "../typescript";

export interface ImportedValue {
	/** The import declaration the name is bound by. */
	declaration: ImportDeclaration;
	/** The name the module exports the value under, whatever its local alias. */
	name: string;
	/** The module specifier, as written in the import. */
	source: string;
}

/**
 * The module and exported name that `name` reads through a value import of
 * its file: `X` bound to a named import, aliased or not, or `ns.X` where `ns`
 * is bound to a namespace import, written as a property access or as a
 * qualified name. The module does not have to resolve. `null` for anything
 * else: a default import, a type-only import, a name a closer declaration
 * shadows.
 */
export function importedValue(ts: TypeScript, checker: TypeChecker, name: Node): ImportedValue | null {
	if (ts.isIdentifier(name)) {
		return namedImport(ts, bindingOf(checker, name));
	}

	if (ts.isPropertyAccessExpression(name) && ts.isIdentifier(name.expression)) {
		return namespaceImport(ts, bindingOf(checker, name.expression), name.name.text);
	}

	if (ts.isQualifiedName(name) && ts.isIdentifier(name.left)) {
		return namespaceImport(ts, bindingOf(checker, name.left), name.right.text);
	}

	return null;
}

function bindingOf(checker: TypeChecker, identifier: Node): Declaration | undefined {
	return checker.getSymbolAtLocation(identifier)?.declarations?.[0];
}

function imported(ts: TypeScript, clause: ImportClause, name: string): ImportedValue | null {
	const declaration = clause.parent;
	if (!ts.isImportDeclaration(declaration) || !ts.isStringLiteral(declaration.moduleSpecifier)) {
		return null;
	}

	return { declaration, name, source: declaration.moduleSpecifier.text };
}

function namedImport(ts: TypeScript, binding: Declaration | undefined): ImportedValue | null {
	if (binding === undefined || !ts.isImportSpecifier(binding) || ts.isTypeOnlyImportDeclaration(binding)) {
		return null;
	}

	return imported(ts, binding.parent.parent, (binding.propertyName ?? binding.name).text);
}

function namespaceImport(ts: TypeScript, binding: Declaration | undefined, member: string): ImportedValue | null {
	if (binding === undefined || !ts.isNamespaceImport(binding) || ts.isTypeOnlyImportDeclaration(binding)) {
		return null;
	}

	return imported(ts, binding.parent, member);
}
