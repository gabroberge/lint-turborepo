import type { FileAnalysis } from "../analysis";
import { rawImport } from "../import";
import type { ModuleInfo } from "../module";
import { moduleOf } from "../module";
import { isAccessible } from "./is-accessible";

/** The imports of the analyzed file that break another module's encapsulation, by import text, with that module. */
export function encapsulationViolations(analysis: FileAnalysis): Map<string, ModuleInfo> {
	const { configuration, project } = analysis.context();
	const imports = analysis.imports();
	const modules = analysis.modules();
	const ownModule = moduleOf(modules, analysis.file).path;
	const violations = new Map<string, ModuleInfo>();

	for (const importedPath of imports.importedPaths) {
		const importedModule = moduleOf(modules, importedPath);

		if (!isAccessible(importedModule, importedPath, ownModule, project.rootDirectory, configuration)) {
			violations.set(rawImport(imports, importedPath), importedModule);
		}
	}

	return violations;
}
