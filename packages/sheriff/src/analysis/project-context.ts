import { existsSync } from "node:fs";
import { isAbsolute } from "node:path";

import type { Configuration } from "../config";
import { configurationFor } from "../config";
import type { TypeScriptProject } from "../resolution";
import { typeScriptProjectFor } from "../resolution";
import { nearestTsConfig } from "../tsconfig";
import type { TypeScript } from "../typescript";

export interface ProjectContext {
	configuration: Configuration;
	project: TypeScriptProject;
}

/** The TypeScript project and Sheriff configuration `file` belongs to. Like Sheriff, `file` must exist on disk. */
export function projectContext(ts: TypeScript, file: string): ProjectContext {
	if (!isAbsolute(file)) {
		throw new Error(`FsPath: ${file} is not absolute`);
	}

	if (!existsSync(file)) {
		throw new Error(`FsPath: ${file} does not exist`);
	}

	const project = typeScriptProjectFor(ts, nearestTsConfig(file));

	return { configuration: configurationFor(ts, project.rootDirectory), project };
}
