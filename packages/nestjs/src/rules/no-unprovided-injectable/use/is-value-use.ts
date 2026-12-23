import type { TypeScript } from "@gabroberge/typescript-ast";
import type { ExportSpecifier, HeritageClause, Identifier, ImportSpecifier, Node } from "typescript";

/**
 * Whether a reference to a class hands the class itself to some code, which
 * may then register or instantiate it out of the sight of the module index:
 * an argument, an element of an array, a property value, the operand of
 * `new`, the base of a class, an alias. An import or export specifier that
 * gives the class another name is one too, since nothing shows what is done
 * under that name.
 *
 * It is not one where only the type is named: an annotation, a type
 * argument, `implements`, `typeof` in a type, a specifier that keeps the
 * name, a type-only specifier.
 */
export function isValueUse(ts: TypeScript, reference: Identifier): boolean {
	const { parent } = reference;
	if (ts.isImportSpecifier(parent) || ts.isExportSpecifier(parent)) {
		return renames(ts, parent);
	}

	for (let node: Node = parent; !ts.isSourceFile(node); node = node.parent) {
		if (ts.isExpressionWithTypeArguments(node) && ts.isHeritageClause(node.parent)) {
			return extendsClass(ts, node.parent);
		}

		// `Box<string>` written as an expression is the class itself, in the node of a type.
		if (ts.isTypeNode(node) && !ts.isExpressionWithTypeArguments(node)) {
			return false;
		}
	}

	return true;
}

function extendsClass(ts: TypeScript, clause: HeritageClause): boolean {
	return clause.token === ts.SyntaxKind.ExtendsKeyword && ts.isClassLike(clause.parent);
}

function renames(ts: TypeScript, specifier: ExportSpecifier | ImportSpecifier): boolean {
	const { name, propertyName } = specifier;
	if (propertyName === undefined || ts.isTypeOnlyImportOrExportDeclaration(specifier)) {
		return false;
	}

	return propertyName.text !== name.text;
}
