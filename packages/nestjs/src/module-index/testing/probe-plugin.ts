import type { ConfiguredPlugin, PluginRule } from "@gabroberge/oxlint-plugin";
import { defineConfiguredPlugin } from "@gabroberge/oxlint-plugin";
import { dirname, relative } from "node:path";

import type { SourcedEntry, TokenIdentity } from "../../module-metadata";
import { lintedModule } from "../linted-module";

/**
 * Reports each module class of the linted file with its providers as the
 * module index reads them: a class by its name and the file that declares
 * it, from the folder of the linted file, anything else by its kind.
 */
const moduleProbeRule: PluginRule = {
	create(context) {
		return {
			ClassDeclaration(node) {
				const module = lintedModule(context, node);
				if (module === null || node.id === null) {
					return;
				}

				const folder = dirname(context.filename);
				const providers = module.definition.decorator.providers.entries.map((entry) => provider(folder, entry));

				context.report({ message: `${node.id.name} provides ${providers.join(", ")}`, node: node.id });
			}
		};
	},
	defaultSeverity: "error",
	meta: { schema: [], type: "problem" },
	name: "module"
};

/** A plugin for specs: it shows what a rule gets from the module index under the linter that loads it. */
const probePlugin: ConfiguredPlugin = defineConfiguredPlugin("probe", [moduleProbeRule]);

export default probePlugin;

function declared(folder: string, token: TokenIdentity): string {
	if (token.kind !== "declaration" || token.file === undefined) {
		return token.kind;
	}

	return `${token.name} of ${relative(folder, token.file)}`;
}

function provider(folder: string, entry: SourcedEntry): string {
	if (entry.kind !== "reference") {
		return entry.kind;
	}

	return declared(folder, entry.token);
}
