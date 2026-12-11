import type { Declaration, Node, SourceFile } from "typescript";
import {
	forEachChild,
	getNameOfDeclaration,
	isBindingElement,
	isClassDeclaration,
	isEnumDeclaration,
	isFunctionDeclaration,
	isIdentifier,
	isImportClause,
	isImportSpecifier,
	isInterfaceDeclaration,
	isNamespaceImport,
	isParameter,
	isTypeAliasDeclaration,
	isVariableDeclaration
} from "typescript";

/** The declarations that bind a name in a scope, as a value, a type, or an import. */
const BINDING_DECLARATIONS: readonly ((node: Node) => node is Declaration)[] = [
	isBindingElement,
	isClassDeclaration,
	isEnumDeclaration,
	isFunctionDeclaration,
	isImportClause,
	isImportSpecifier,
	isInterfaceDeclaration,
	isNamespaceImport,
	isParameter,
	isTypeAliasDeclaration,
	isVariableDeclaration
];

export function bindingCount(source: SourceFile, name: string): number {
	let count = 0;

	const visit = (node: Node): void => {
		if (bindsName(node, name)) {
			count++;
		}

		forEachChild(node, visit);
	};

	visit(source);
	return count;
}

function bindsName(node: Node, name: string): boolean {
	if (!isBindingDeclaration(node)) {
		return false;
	}

	const declared = getNameOfDeclaration(node);

	return declared !== undefined && isIdentifier(declared) && declared.text === name;
}

function isBindingDeclaration(node: Node): node is Declaration {
	return BINDING_DECLARATIONS.some((isDeclaration) => isDeclaration(node));
}
