import { turnCache } from "../cache";
import { createTypeScriptProject } from "./create-typescript-project";
import type { TypeScriptProject } from "./typescript-project";

// The project holds TypeScript's module resolution cache, which remembers which files existed: it must not outlive the
// turn either.
const projects = turnCache<string, TypeScriptProject>();

/** The project configured by `tsConfigPath`, built once per config file and event-loop turn. */
export function typeScriptProjectFor(tsConfigPath: string): TypeScriptProject {
	const cached = projects.get(tsConfigPath);

	if (cached !== undefined) {
		return cached;
	}

	const project = createTypeScriptProject(tsConfigPath);

	projects.set(tsConfigPath, project);

	return project;
}
