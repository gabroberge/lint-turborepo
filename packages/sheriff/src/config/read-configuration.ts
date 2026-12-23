import { existsSync } from "node:fs";
import { join } from "node:path";

import type { TypeScript } from "../typescript";
import type { Configuration } from "./configuration";
import { defaultConfiguration } from "./default-configuration";
import { evaluateConfigFile } from "./evaluate-config-file";
import { parseConfig } from "./parse-config";

/** The configuration of the project rooted at `rootDirectory`, from its `sheriff.config.ts` or the defaults. */
export function readConfiguration(ts: TypeScript, rootDirectory: string): Configuration {
	const configFile = join(rootDirectory, "sheriff.config.ts");

	if (!existsSync(configFile)) {
		return { ...defaultConfiguration, isConfigFileMissing: true };
	}

	const userConfig = evaluateConfigFile(ts, configFile);

	if (userConfig === undefined) {
		throw new Error(`${configFile} does not export config`);
	}

	return parseConfig(userConfig);
}
