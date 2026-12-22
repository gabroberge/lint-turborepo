import ts from "typescript";

import { inMemoryHost } from "./in-memory-host";
import { topLevelDeclaration } from "./top-level-declaration";

export interface TypedSource {
	checker: ts.TypeChecker;
	/** A top-level declaration of the source by name; throws when there is none. */
	declarationOf: (name: string) => ts.Node;
	/** The initializer of a top-level variable of the source by name; throws when there is none. */
	initializerOf: (name: string) => ts.Expression;
	program: ts.Program;
	/** The type of a top-level declaration of the source by name; throws when there is none. */
	typeOf: (name: string) => ts.Type;
}

const DEFAULT_OPTIONS: ts.CompilerOptions = {
	module: ts.ModuleKind.ESNext,
	moduleResolution: ts.ModuleResolutionKind.Bundler,
	noEmit: true,
	skipLibCheck: true,
	strict: true,
	target: ts.ScriptTarget.ES2023
};

/**
 * A TypeScript program over `code`, read as the file `fileName`. Only that
 * file is in memory: its imports resolve from disk, from the directory of
 * `fileName`. `options` override strict ES2023 module defaults, whose
 * default libraries include the DOM.
 */
export function typedSource(code: string, fileName: string, options: ts.CompilerOptions = {}): TypedSource {
	const compilerOptions = { ...DEFAULT_OPTIONS, ...options };
	const program = ts.createProgram([fileName], compilerOptions, inMemoryHost(code, fileName, compilerOptions));
	const checker = program.getTypeChecker();
	const sourceFile = program.getSourceFile(fileName);

	if (sourceFile === undefined) {
		throw new Error(`${fileName} is not in the program`);
	}

	return {
		checker,
		declarationOf: (name) => topLevelDeclaration(sourceFile, name),
		initializerOf: (name) => initializer(topLevelDeclaration(sourceFile, name), name),
		program,
		typeOf: (name) => checker.getTypeAtLocation(topLevelDeclaration(sourceFile, name))
	};
}

function initializer(declaration: ts.Node, name: string): ts.Expression {
	if (!ts.isVariableDeclaration(declaration) || declaration.initializer === undefined) {
		throw new Error(`${name} is not a variable with an initializer`);
	}

	return declaration.initializer;
}
