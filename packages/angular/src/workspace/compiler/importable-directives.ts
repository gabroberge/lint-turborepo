import type { NgtscProgram } from "@angular/compiler-cli";
import type ts from "typescript";

import type { DirectiveClass, NgModuleClass } from "./angular-classes";
import { angularClasses } from "./angular-classes";

/** A directive or a component that a component can import. */
export interface ImportableDirective extends DirectiveClass {
	name: string;
	/** The names of the NgModules that export it, through the NgModules they export too. */
	ngModules: readonly string[];
}

const importable = new WeakMap<NgtscProgram, readonly ImportableDirective[]>();

/**
 * Every directive and component of the program that a component can
 * import: standalone, or exported by an NgModule. Those of a package are
 * known once a file of the program imports from the package. A class or an
 * NgModule whose name starts with `ɵ` is Angular's private API: it is left
 * out.
 */
export function importableDirectives(program: NgtscProgram): readonly ImportableDirective[] {
	let directives = importable.get(program);
	if (directives === undefined) {
		directives = readImportable(program);
		importable.set(program, directives);
	}

	return directives;
}

/** The classes an NgModule exports, those of the NgModules it exports included. */
function exportedClasses(
	ngModule: NgModuleClass,
	ngModules: ReadonlyMap<ts.ClassDeclaration, NgModuleClass>
): Set<ts.ClassDeclaration> {
	const exported = new Set<ts.ClassDeclaration>();
	const pending = [...ngModule.exports];

	for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
		if (exported.has(next)) {
			continue;
		}

		exported.add(next);
		pending.push(...(ngModules.get(next)?.exports ?? []));
	}

	return exported;
}

/** The names of the public NgModules that export each class, directly or through an NgModule they export. */
function exportingModules(
	ngModules: ReadonlyMap<ts.ClassDeclaration, NgModuleClass>
): Map<ts.ClassDeclaration, string[]> {
	const exporters = new Map<ts.ClassDeclaration, string[]>();

	for (const ngModule of ngModules.values()) {
		const name = ngModule.declaration.name?.text ?? "";
		if (isPrivate(name)) {
			continue;
		}

		for (const exported of exportedClasses(ngModule, ngModules)) {
			exporters.set(exported, [...(exporters.get(exported) ?? []), name]);
		}
	}

	return exporters;
}

function isPrivate(name: string): boolean {
	return name.startsWith("ɵ");
}

function readImportable(program: NgtscProgram): ImportableDirective[] {
	const tsProgram = program.compiler.getCurrentProgram();
	const directives: DirectiveClass[] = [];
	const ngModules = new Map<ts.ClassDeclaration, NgModuleClass>();

	for (const sourceFile of tsProgram.getSourceFiles()) {
		if (tsProgram.isSourceFileDefaultLibrary(sourceFile)) {
			continue;
		}

		const classes = angularClasses(program, sourceFile);

		directives.push(...classes.directives);

		for (const ngModule of classes.ngModules) {
			ngModules.set(ngModule.declaration, ngModule);
		}
	}

	const exporters = exportingModules(ngModules);

	return directives.flatMap((directive) => {
		const name = directive.declaration.name?.text ?? "";
		const modules = exporters.get(directive.declaration) ?? [];

		if (isPrivate(name) || (!directive.standalone && modules.length === 0)) {
			return [];
		}

		return [{ ...directive, name, ngModules: modules }];
	});
}
