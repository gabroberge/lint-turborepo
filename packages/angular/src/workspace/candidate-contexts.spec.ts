import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { candidateContexts } from "./candidate-contexts";
import { workspaceFiles } from "./files/workspace-files";
import type { WorkspaceProjects } from "./project/workspace-projects";
import { workspaceProjects } from "./project/workspace-projects";
import { fixturesDir } from "./testing/fixtures-dir";
import { projectFiles } from "./testing/project-files";
import { workspaceFixture } from "./testing/workspace-fixture";

const PANEL =
	'import { Component } from "@angular/core";\n@Component({ selector: "app-panel", template: "" })\nexport class Panel {}\n';

/** The components of the contexts a file has in its candidate projects; `null` when none holds it. */
function componentsOf(file: string, projects: WorkspaceProjects, onlyWithNewFiles: boolean): string[] | null {
	const contexts = candidateContexts(file, projects, onlyWithNewFiles);
	if (contexts === null) {
		return null;
	}

	return contexts.map((context) => context.component);
}

describe(candidateContexts, { timeout: 60_000 }, () => {
	it("gives the contexts of the first candidate project that holds the file", () => {
		expect.assertions(1);

		const projects = workspaceProjects(workspaceFiles(0));

		expect(componentsOf(`${workspaceFixture}/app/card.html`, projects, false)).toStrictEqual(["Card"]);
	});

	it("goes on to the next candidate when a project does not hold the file", () => {
		expect.assertions(1);

		const projects = workspaceProjects(workspaceFiles(0));

		expect(componentsOf(`${workspaceFixture}/spec/harness.ts`, projects, false)).toStrictEqual(["Harness"]);
	});

	it("gives nothing when no candidate project holds the file", () => {
		expect.assertions(1);

		const projects = workspaceProjects(workspaceFiles(0));

		expect(componentsOf(`${workspaceFixture}/app/orphan.html`, projects, false)).toBeNull();
	});

	it("gives nothing for a file without a candidate project", () => {
		expect.assertions(1);

		expect(componentsOf("/outside/card.html", workspaceProjects(workspaceFiles(0)), false)).toBeNull();
	});

	describe("with only the projects that gained files", () => {
		it("leaves a project whose list of files did not change", () => {
			expect.assertions(1);

			const projects = workspaceProjects(workspaceFiles(0));

			expect(componentsOf(`${workspaceFixture}/app/card.html`, projects, true)).toBeNull();
		});

		it("finds a file created since its project was read", () => {
			expect.assertions(1);

			const components = withTemporaryDirectory(fixturesDir, projectFiles({ "model.ts": "" }), (project) => {
				const projects = workspaceProjects(workspaceFiles(0));

				projects(`${project}/tsconfig.json`).program();
				writeFileSync(`${project}/panel.ts`, PANEL);

				return [
					componentsOf(`${project}/panel.ts`, projects, false),
					componentsOf(`${project}/panel.ts`, projects, true)
				];
			});

			expect(components).toStrictEqual([null, ["Panel"]]);
		});
	});
});
