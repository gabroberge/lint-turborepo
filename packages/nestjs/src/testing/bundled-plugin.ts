import { join } from "node:path";
import { build } from "tsdown";

import { packageRoot } from "./package-root";

/**
 * The path of one ES module that holds the plugin a source file of this
 * package exports by default, as the package's build would bundle it: what
 * Oxlint needs to load a plugin that is not part of `dist`. `name` names the
 * folder of the bundle, one per plugin.
 */
export async function bundledPlugin(entry: string, name: string): Promise<string> {
	const outDir = join(packageRoot, "node_modules/.cache/bundled-plugins", name);

	await build({
		clean: true,
		config: false,
		cwd: packageRoot,
		dts: false,
		entry: { plugin: entry },
		fixedExtension: true,
		format: "esm",
		hash: false,
		logLevel: "silent",
		outDir,
		report: false
	});

	return join(outDir, "plugin.mjs");
}
