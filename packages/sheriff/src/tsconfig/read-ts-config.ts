import { readFileSync } from "node:fs";
import ts from "typescript";

import type { RawTsConfig } from "./raw-ts-config";

/** The content of the config file at `path`, parsed with TypeScript's JSON reader, comments and trailing commas allowed. */
export function readTsConfig(path: string): RawTsConfig {
	const content = readFileSync(path, "utf8");

	return ts.readConfigFile(path, () => content).config as RawTsConfig;
}
