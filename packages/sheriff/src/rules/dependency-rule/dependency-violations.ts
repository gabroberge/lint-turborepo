import type { FileAnalysis } from "../../analysis";
import { rawImport } from "../../import";
import { moduleOf } from "../../module";
import { tagsForModule } from "../../tag";
import { dependencyMessage } from "./dependency-message";
import { violatingTag } from "./violating-tag";

/**
 * The dependency rule messages of the analyzed file, by import text, or `null` when the project has no
 * `sheriff.config.ts` and the rule is off.
 *
 * Like Sheriff, the importing module's tags are computed even without imports from other modules, so a tagging error
 * is reported anyway.
 */
export function dependencyViolations(analysis: FileAnalysis): Map<string, string> | null {
	const { configuration, project } = analysis.context();

	if (configuration.isConfigFileMissing) {
		return null;
	}

	const { autoTagging, depRules, modules: moduleConfig } = configuration;
	const { rootDirectory } = project;
	const imports = analysis.imports();
	const modules = analysis.modules();
	const fromModule = moduleOf(modules, analysis.file).path;
	const fromTags = tagsForModule(fromModule, rootDirectory, moduleConfig, autoTagging);
	const messages = new Map<string, string>();

	// Sheriff computes the imported module's tags once per importing tag: without one, they are never computed.
	if (fromTags.length === 0) {
		return messages;
	}

	for (const importedPath of imports.importedPaths) {
		const toModule = moduleOf(modules, importedPath).path;

		if (toModule === fromModule) {
			continue;
		}

		const toTags = tagsForModule(toModule, rootDirectory, moduleConfig, autoTagging);
		// Sheriff hands the imported module's path as the imported file's path, too.
		const context = {
			fromFilePath: analysis.file,
			fromModulePath: fromModule,
			toFilePath: toModule,
			toModulePath: toModule
		};
		const fromTag = violatingTag(fromTags, toTags, depRules, context);

		if (fromTag !== undefined) {
			messages.set(
				rawImport(imports, importedPath),
				dependencyMessage(rootDirectory, fromModule, toModule, fromTag, toTags)
			);
		}
	}

	return messages;
}
