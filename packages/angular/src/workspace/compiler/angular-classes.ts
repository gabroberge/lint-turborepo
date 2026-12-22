import type { NgtscProgram } from "@angular/compiler-cli";
import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";

/** The directives and NgModules that a file declares at its top level. */
export interface AngularClasses {
	directives: readonly DirectiveClass[];
	ngModules: readonly NgModuleClass[];
}

/** A directive or a component, with the selector a template matches it by. */
export interface DirectiveClass {
	declaration: ts.ClassDeclaration;
	selector: string;
	standalone: boolean;
}

/** An NgModule, with what it exports: directives, components, pipes and other NgModules. */
export interface NgModuleClass {
	declaration: ts.ClassDeclaration;
	exports: readonly ts.ClassDeclaration[];
}

const declarationFileClasses = new WeakMap<ts.SourceFile, AngularClasses>();

/**
 * The directives and NgModules that a file of the program declares at its
 * top level, from their Angular metadata. A directive without a selector
 * is left out. A declaration file does not change between the programs of
 * a project, so what it declares is read once.
 */
export function angularClasses(program: NgtscProgram, sourceFile: ts.SourceFile): AngularClasses {
	if (!sourceFile.isDeclarationFile) {
		return readClasses(program, sourceFile);
	}

	let classes = declarationFileClasses.get(sourceFile);
	if (classes === undefined) {
		classes = readClasses(program, sourceFile);
		declarationFileClasses.set(sourceFile, classes);
	}

	return classes;
}

function readClasses(program: NgtscProgram, sourceFile: ts.SourceFile): AngularClasses {
	const { ts } = angularCompiler();
	const typeChecker = program.compiler.getTemplateTypeChecker();
	const directives: DirectiveClass[] = [];
	const ngModules: NgModuleClass[] = [];

	for (const statement of sourceFile.statements) {
		if (!ts.isClassDeclaration(statement)) {
			continue;
		}

		const directive = typeChecker.getDirectiveMetadata(statement);
		if (directive !== null && directive.selector !== null) {
			directives.push({
				declaration: statement,
				selector: directive.selector,
				standalone: directive.isStandalone
			});
		}

		const ngModule = typeChecker.getNgModuleMetadata(statement);
		if (ngModule !== null) {
			const exports = ngModule.exports.flatMap((exported) => {
				if (!ts.isClassDeclaration(exported.node)) {
					return [];
				}

				return [exported.node];
			});

			ngModules.push({ declaration: statement, exports });
		}
	}

	return { directives, ngModules };
}
