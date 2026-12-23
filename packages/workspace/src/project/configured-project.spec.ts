import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { workspaceFiles } from "../files/workspace-files";
import { workspaceFixture } from "../testing/workspace-fixture";
import { typescriptCompiler } from "../typescript/typescript-compiler";
import { configuredProject } from "./configured-project";
import { dependencySourceFiles } from "./dependency-source-files";

const FILES = { "card.ts": "export const card = 1;", "tsconfig.json": '{ "include": ["*.ts"] }' };
const compiler = typescriptCompiler(() => ts);

describe(configuredProject, { timeout: 60_000 }, () => {
	describe("program", () => {
		it("compiles the files of the tsconfig file", () => {
			expect.assertions(1);

			const project = configuredProject(
				compiler,
				`${workspaceFixture}/tsconfig.app.json`,
				workspaceFiles(0),
				dependencySourceFiles()
			);

			expect(project.program()?.getSourceFile(`${workspaceFixture}/app/card.ts`)).toBeDefined();
		});

		it("gives nothing for a tsconfig file without files of its own", () => {
			expect.assertions(1);

			const project = configuredProject(
				compiler,
				`${workspaceFixture}/tsconfig.json`,
				workspaceFiles(0),
				dependencySourceFiles()
			);

			expect(project.program()).toBeNull();
		});

		it("gives the same program while no file changes", () => {
			expect.assertions(1);

			const project = configuredProject(
				compiler,
				`${workspaceFixture}/tsconfig.spec.json`,
				workspaceFiles(0),
				dependencySourceFiles()
			);

			expect(project.program()).toBe(project.program());
		});

		it("compiles again from the previous program once a file changed", () => {
			expect.assertions(2);

			const files = workspaceFiles(0);
			const project = configuredProject(
				compiler,
				`${workspaceFixture}/tsconfig.spec.json`,
				files,
				dependencySourceFiles()
			);
			const harness = `${workspaceFixture}/spec/harness.ts`;
			const first = project.program();

			files.lint(harness, "export const harness = 1;");
			const second = project.program();

			expect(second).not.toBe(first);
			expect(second?.getSourceFile(harness)?.text).toBe("export const harness = 1;");
		});
	});

	describe("release", () => {
		it("makes the dependencies only the project read unused", () => {
			expect.assertions(2);

			const dependencies = dependencySourceFiles();
			const tsconfig = `${workspaceFixture}/tsconfig.app.json`;
			const project = configuredProject(compiler, tsconfig, workspaceFiles(0), dependencies);
			const library = project
				.program()
				?.getSourceFiles()
				.find((sourceFile) => sourceFile.fileName.endsWith("/lib.es5.d.ts"));

			project.release();
			dependencies.forgetUnused();

			const next = configuredProject(compiler, tsconfig, workspaceFiles(0), dependencies).program();

			expect(library).toBeDefined();
			expect(next?.getSourceFiles()).not.toContain(library);
		});
	});

	describe("reloadRoots", () => {
		it("gives false while the tsconfig file lists the same files", () => {
			expect.assertions(1);

			const project = configuredProject(
				compiler,
				`${workspaceFixture}/tsconfig.spec.json`,
				workspaceFiles(0),
				dependencySourceFiles()
			);

			expect(project.reloadRoots()).toBe(false);
		});

		it("adds a file created since to the next program", () => {
			expect.assertions(2);

			withTemporaryDirectory(tmpdir(), FILES, (directory) => {
				const project = configuredProject(
					compiler,
					`${directory}/tsconfig.json`,
					workspaceFiles(0),
					dependencySourceFiles()
				);
				project.program();
				writeFileSync(`${directory}/panel.ts`, "export const panel = 1;");

				expect(project.reloadRoots()).toBe(true);
				expect(project.program()?.getSourceFile(`${directory}/panel.ts`)).toBeDefined();
			});
		});
	});
});
