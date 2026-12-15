import { createTypeScriptProject } from "./create-typescript-project";
import type { TypeScriptProject } from "./typescript-project";

const projects = new Map<string, TypeScriptProject>();

/** The project configured by `tsConfigPath`, built once per config file and process. */
export function typeScriptProjectFor(tsConfigPath: string): TypeScriptProject {
	const cached = projects.get(tsConfigPath);

	if (cached !== undefined) {
		return cached;
	}

	const project = createTypeScriptProject(tsConfigPath);

	projects.set(tsConfigPath, project);

	return project;
}
