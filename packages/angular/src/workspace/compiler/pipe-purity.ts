import type { BindingPipe } from "@angular/compiler";
import type { NgtscProgram } from "@angular/compiler-cli";
import type ts from "typescript";

import { compiledPipePurity } from "../pipes/compiled-pipe-purity";
import { angularCompiler } from "./angular-compiler";

/**
 * Whether the pipe that `component` applies in `pipe` is pure. `null` when
 * Angular resolved the name to no pipe, or the purity of the pipe is not
 * known.
 */
export function pipePurity(program: NgtscProgram, component: ts.ClassDeclaration, pipe: BindingPipe): boolean | null {
	const { ngc, ts } = angularCompiler();
	const typeChecker = program.compiler.getTemplateTypeChecker();
	const symbol = typeChecker.getSymbolOfNode(pipe, component);
	if (symbol?.kind !== ngc.SymbolKind.Pipe) {
		return null;
	}

	const declaration = typeChecker.getTsSymbolOfSymbol(symbol.classSymbol)?.valueDeclaration;
	if (declaration === undefined || !ts.isClassDeclaration(declaration)) {
		return null;
	}

	return classPurity(program, declaration);
}

/**
 * Whether the pipe class is pure, from its Angular metadata: its decorator
 * for a pipe of the program, the JavaScript of its package for a pipe of a
 * declaration file, which does not say. `null` when the class is not a
 * pipe, or its package does not tell.
 */
function classPurity(program: NgtscProgram, pipe: ts.ClassDeclaration): boolean | null {
	const metadata = program.compiler.getTemplateTypeChecker().getPipeMetadata(pipe);
	if (metadata === null) {
		return null;
	}

	const sourceFile = pipe.getSourceFile();
	if (sourceFile.isDeclarationFile) {
		return compiledPipePurity(sourceFile.fileName, pipe.name?.text ?? "");
	}

	return metadata.isPure;
}
