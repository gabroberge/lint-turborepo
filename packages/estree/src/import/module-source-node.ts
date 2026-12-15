import type { ESTree } from "@oxlint/plugins";

/** A node that may name another module: a static or dynamic import, or an export. */
export type ModuleSourceNode =
	| ESTree.ExportAllDeclaration
	| ESTree.ExportNamedDeclaration
	| ESTree.ImportDeclaration
	| ESTree.ImportExpression;
