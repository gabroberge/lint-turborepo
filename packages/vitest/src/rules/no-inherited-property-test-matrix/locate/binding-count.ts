import type { TypeScript } from "@gabroberge/typescript-ast";
import type { Declaration, Node, SourceFile } from "typescript";

export function bindingCount(ts: TypeScript, source: SourceFile, name: string): number {
	let count = 0;

	const visit = (node: Node): void => {
		if (bindsName(ts, node, name)) {
			count++;
		}

		ts.forEachChild(node, visit);
	};

	visit(source);
	return count;
}

function bindsName(ts: TypeScript, node: Node, name: string): boolean {
	if (!isBindingDeclaration(ts, node)) {
		return false;
	}

	const declared = ts.getNameOfDeclaration(node);

	return declared !== undefined && ts.isIdentifier(declared) && declared.text === name;
}

/** Whether the node binds a name in a scope, as a value, a type, or an import. */
function isBindingDeclaration(ts: TypeScript, node: Node): node is Declaration {
	return (
		ts.isBindingElement(node) ||
		ts.isClassDeclaration(node) ||
		ts.isEnumDeclaration(node) ||
		ts.isFunctionDeclaration(node) ||
		ts.isImportClause(node) ||
		ts.isImportSpecifier(node) ||
		ts.isInterfaceDeclaration(node) ||
		ts.isNamespaceImport(node) ||
		ts.isParameter(node) ||
		ts.isTypeAliasDeclaration(node) ||
		ts.isVariableDeclaration(node)
	);
}
