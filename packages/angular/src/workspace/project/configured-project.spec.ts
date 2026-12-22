import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { workspaceFiles } from "../files/workspace-files";
import { fixturesDir } from "../testing/fixtures-dir";
import { projectFiles } from "../testing/project-files";
import { workspaceFixture } from "../testing/workspace-fixture";
import { configuredProject } from "./configured-project";

const FILES = projectFiles({ "card.ts": "export const card = 1;" });

describe(configuredProject, { timeout: 60_000 }, () => {
	describe("program", () => {
		it("compiles the files of the tsconfig file", () => {
			expect.assertions(1);

			const program = configuredProject(`${workspaceFixture}/tsconfig.app.json`, workspaceFiles(0)).program();

			expect(program?.getTsProgram().getSourceFile(`${workspaceFixture}/app/card.ts`)).toBeDefined();
		});

		it("gives nothing for a tsconfig file without files of its own", () => {
			expect.assertions(1);

			expect(configuredProject(`${workspaceFixture}/tsconfig.json`, workspaceFiles(0)).program()).toBeNull();
		});

		it("gives the same program while no file changes", () => {
			expect.assertions(1);

			const project = configuredProject(`${workspaceFixture}/tsconfig.spec.json`, workspaceFiles(0));

			expect(project.program()).toBe(project.program());
		});

		it("compiles again from the previous program once a file changed", () => {
			expect.assertions(2);

			const files = workspaceFiles(0);
			const project = configuredProject(`${workspaceFixture}/tsconfig.spec.json`, files);
			const harness = `${workspaceFixture}/spec/harness.ts`;
			const first = project.program();

			files.lint(harness, "export const harness = 1;");
			const second = project.program();

			expect(second).not.toBe(first);
			expect(second?.getTsProgram().getSourceFile(harness)?.text).toBe("export const harness = 1;");
		});
	});

	describe("reloadRoots", () => {
		it("gives false while the tsconfig file lists the same files", () => {
			expect.assertions(1);

			const project = configuredProject(`${workspaceFixture}/tsconfig.spec.json`, workspaceFiles(0));

			expect(project.reloadRoots()).toBe(false);
		});

		it("adds a file created since to the next program", () => {
			expect.assertions(2);

			withTemporaryDirectory(fixturesDir, FILES, (directory) => {
				const project = configuredProject(`${directory}/tsconfig.json`, workspaceFiles(0));
				project.program();
				writeFileSync(`${directory}/panel.ts`, "export const panel = 1;");

				expect(project.reloadRoots()).toBe(true);
				expect(project.program()?.getTsProgram().getSourceFile(`${directory}/panel.ts`)).toBeDefined();
			});
		});
	});
});
