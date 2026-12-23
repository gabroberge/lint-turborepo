import { join } from "node:path";

import { oxlintMessages } from "../../../testing/oxlint-messages";
import { packageRoot } from "../../../testing/package-root";
import type { FixtureProject } from "./project-file";
import { projectFile } from "./project-file";

/**
 * The messages the rule reports under Oxlint for the file at `path` of the
 * fixture `project`, linted where it is. It loads the built plugin from
 * `dist`, so the package must be built from the current sources.
 */
export function oxlintProjectMessages(project: FixtureProject, path: string): string[] {
	return oxlintMessages(
		join(packageRoot, "dist/index.mjs"),
		"nestjs/no-unprovided-injectable",
		projectFile(project, path)
	);
}
