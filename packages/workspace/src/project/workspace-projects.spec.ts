import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { workspaceFiles } from "../files/workspace-files";
import { workspaceFixture } from "../testing/workspace-fixture";
import { typescriptCompiler } from "../typescript/typescript-compiler";
import type { WorkspaceProjects } from "./workspace-projects";
import { workspaceProjects } from "./workspace-projects";

const APP = `${workspaceFixture}/tsconfig.app.json`;
const SPEC = `${workspaceFixture}/tsconfig.spec.json`;

const TSCONFIG = JSON.stringify({
	compilerOptions: { module: "ESNext", moduleResolution: "bundler", noEmit: true, types: [] },
	include: ["*.ts"]
});

/** Two projects with the same options, side by side, that import the same library. */
const LIBRARY_WORKSPACE = {
	"app/card.ts": 'import { value } from "library";\nexport const title = value;',
	"app/tsconfig.json": TSCONFIG,
	"node_modules/library/index.d.ts": "export declare const value: string;",
	"node_modules/library/package.json": '{ "name": "library", "types": "index.d.ts", "version": "1.0.0" }',
	"tool/card.ts": 'import { value } from "library";\nexport const title = value;',
	"tool/tsconfig.json": TSCONFIG
};

const compiler = typescriptCompiler(() => ts);

/**
 * The source file the project of `tsconfig`, in the workspace in
 * `directory`, has for the library once it is compiled.
 */
function library(projects: WorkspaceProjects<ts.Program>, directory: string, tsconfig: string): ts.SourceFile {
	const sourceFile = projects
		.linted([`${directory}/${tsconfig}`])[0]
		?.program()
		?.getSourceFile(`${directory}/node_modules/library/index.d.ts`);

	if (sourceFile === undefined) {
		throw new Error(`${tsconfig} does not read the library`);
	}

	return sourceFile;
}

describe(workspaceProjects, { timeout: 60_000 }, () => {
	describe("linted", () => {
		it("gives the same project each time a tsconfig file is asked for", () => {
			expect.assertions(1);

			const projects = workspaceProjects(compiler, workspaceFiles(0));

			expect(projects.linted([APP])[0]).toBe(projects.linted([APP])[0]);
		});

		it("gives each tsconfig file its own project, in the order asked", () => {
			expect.assertions(2);

			const projects = workspaceProjects(compiler, workspaceFiles(0));
			const [app, spec] = projects.linted([APP, SPEC]);

			expect(app).not.toBe(spec);
			expect(projects.linted([SPEC, APP])).toStrictEqual([spec, app]);
		});

		it("gives the project of the tsconfig file", () => {
			expect.assertions(1);

			const projects = workspaceProjects(compiler, workspaceFiles(0));

			expect(projects.linted([`${workspaceFixture}/tsconfig.json`])[0]?.program()).toBeNull();
		});

		it("keeps a project that is not asked for, with its program", () => {
			expect.assertions(2);

			const projects = workspaceProjects(compiler, workspaceFiles(0));
			const [app] = projects.linted([APP]);
			const program = app?.program();

			projects.linted([SPEC]);

			expect(projects.linted([APP])[0]).toBe(app);
			expect(app?.program()).toBe(program);
		});

		it("releases a project that is not asked for once its tsconfig file no longer exists", () => {
			expect.assertions(1);

			const released = withTemporaryDirectory(tmpdir(), LIBRARY_WORKSPACE, (directory) => {
				const projects = workspaceProjects(compiler, workspaceFiles(0));
				const [app] = projects.linted([`${directory}/app/tsconfig.json`]);

				rmSync(`${directory}/app/tsconfig.json`);
				projects.linted([`${directory}/tool/tsconfig.json`]);
				writeFileSync(`${directory}/app/tsconfig.json`, TSCONFIG);

				return projects.linted([`${directory}/app/tsconfig.json`])[0] !== app;
			});

			expect(released).toBe(true);
		});

		it("keeps the dependencies of a project it releases", () => {
			expect.assertions(1);

			const kept = withTemporaryDirectory(tmpdir(), LIBRARY_WORKSPACE, (directory) => {
				const projects = workspaceProjects(compiler, workspaceFiles(0));
				const before = library(projects, directory, "app/tsconfig.json");

				rmSync(`${directory}/app/tsconfig.json`);

				return library(projects, directory, "tool/tsconfig.json") === before;
			});

			expect(kept).toBe(true);
		});
	});

	describe("release", () => {
		it("gives another project the next time the tsconfig file is asked for", () => {
			expect.assertions(1);

			const projects = workspaceProjects(compiler, workspaceFiles(0));
			const [app] = projects.linted([APP]);

			projects.release(APP);

			expect(projects.linted([APP])[0]).not.toBe(app);
		});

		it("keeps the other projects", () => {
			expect.assertions(1);

			const projects = workspaceProjects(compiler, workspaceFiles(0));
			const [, spec] = projects.linted([APP, SPEC]);

			projects.release(APP);

			expect(projects.linted([SPEC])[0]).toBe(spec);
		});

		it("does nothing for a tsconfig file the workspace has no project of", () => {
			expect.assertions(1);

			const projects = workspaceProjects(compiler, workspaceFiles(0));
			const [app] = projects.linted([APP]);

			projects.release(SPEC);

			expect(projects.linted([APP])[0]).toBe(app);
		});

		it("keeps the dependencies the project read, the same source files for the project compiled again", () => {
			expect.assertions(1);

			const kept = withTemporaryDirectory(tmpdir(), LIBRARY_WORKSPACE, (directory) => {
				const projects = workspaceProjects(compiler, workspaceFiles(0));
				const before = library(projects, directory, "app/tsconfig.json");

				projects.release(`${directory}/app/tsconfig.json`);

				return library(projects, directory, "app/tsconfig.json") === before;
			});

			expect(kept).toBe(true);
		});
	});

	describe("releaseAll", () => {
		it("gives another project for every tsconfig file asked for again", () => {
			expect.assertions(2);

			const projects = workspaceProjects(compiler, workspaceFiles(0));
			const [app, spec] = projects.linted([APP, SPEC]);

			projects.releaseAll();

			const [nextApp, nextSpec] = projects.linted([APP, SPEC]);

			expect(nextApp).not.toBe(app);
			expect(nextSpec).not.toBe(spec);
		});

		it("does nothing in a workspace without a project", () => {
			expect.assertions(1);

			const projects = workspaceProjects(compiler, workspaceFiles(0));

			projects.releaseAll();

			expect(projects.linted([`${workspaceFixture}/tsconfig.json`])[0]?.program()).toBeNull();
		});

		it("keeps the dependencies the projects read, the same source files for a project compiled again", () => {
			expect.assertions(1);

			const kept = withTemporaryDirectory(tmpdir(), LIBRARY_WORKSPACE, (directory) => {
				const projects = workspaceProjects(compiler, workspaceFiles(0));
				const before = library(projects, directory, "app/tsconfig.json");

				projects.releaseAll();

				return library(projects, directory, "tool/tsconfig.json") === before;
			});

			expect(kept).toBe(true);
		});
	});

	describe("forgetUnusedDependencies", () => {
		it("drops the dependencies only released projects read", () => {
			expect.assertions(1);

			const kept = withTemporaryDirectory(tmpdir(), LIBRARY_WORKSPACE, (directory) => {
				const projects = workspaceProjects(compiler, workspaceFiles(0));
				const before = library(projects, directory, "app/tsconfig.json");

				projects.release(`${directory}/app/tsconfig.json`);
				projects.forgetUnusedDependencies();

				return library(projects, directory, "app/tsconfig.json") === before;
			});

			expect(kept).toBe(false);
		});

		it("keeps the dependencies a project of the workspace read, the same source files", () => {
			expect.assertions(1);

			const kept = withTemporaryDirectory(tmpdir(), LIBRARY_WORKSPACE, (directory) => {
				const projects = workspaceProjects(compiler, workspaceFiles(0));
				const before = library(projects, directory, "app/tsconfig.json");

				library(projects, directory, "tool/tsconfig.json");
				projects.release(`${directory}/app/tsconfig.json`);
				projects.forgetUnusedDependencies();

				return [
					library(projects, directory, "tool/tsconfig.json") === before,
					library(projects, directory, "app/tsconfig.json") === before
				];
			});

			expect(kept).toStrictEqual([true, true]);
		});

		it("leaves the program of a project of the workspace as it is", () => {
			expect.assertions(1);

			const projects = workspaceProjects(compiler, workspaceFiles(0));
			const [app] = projects.linted([APP]);
			const program = app?.program();

			projects.forgetUnusedDependencies();

			expect(app?.program()).toBe(program);
		});
	});
});
