import { join } from "node:path";

import { fixtureDir } from "./fixture-dir";

export type FixtureProject = "incomplete" | "monorepo" | "project";

/** The absolute path of the file at `path` in the fixture `project`. */
export function projectFile(project: FixtureProject, path: string): string {
	return join(fixtureDir, project, path);
}
