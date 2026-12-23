import { withTemporaryDirectory, writeFileLater } from "@gabroberge/oxlint-testing";
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { workspaceFiles } from "../files/workspace-files";
import { workspaceFixture } from "../testing/workspace-fixture";
import { typescriptCompiler } from "../typescript/typescript-compiler";
import { dependencySourceFiles } from "./dependency-source-files";
import type { TsconfigProject } from "./tsconfig-project";
import { tsconfigProject } from "./tsconfig-project";

const BASE = JSON.stringify({
	compilerOptions: { module: "ESNext", moduleResolution: "bundler", noEmit: true, skipLibCheck: true, types: [] }
});
const STRICT_BASE = BASE.replace('"types"', '"strict":true,"types"');
const FILES = {
	"card.ts": "export const card = 1;",
	"tsconfig.base.json": BASE,
	"tsconfig.json": '{ "extends": "./tsconfig.base.json", "include": ["*.ts"] }'
};
const compiler = typescriptCompiler(() => ts);

/** The source file the program has for the default library every target includes. */
function defaultLibrary(program: ts.Program | null): ts.SourceFile | undefined {
	return program?.getSourceFiles().find((sourceFile) => sourceFile.fileName.endsWith("/lib.es5.d.ts"));
}

/** Whether the program of the project compiles in strict mode. */
function isStrict(project: TsconfigProject<ts.Program>): boolean | undefined {
	return project.program()?.getCompilerOptions().strict;
}

describe(tsconfigProject, { timeout: 60_000 }, () => {
	it("compiles the files of the tsconfig file", () => {
		expect.assertions(1);

		const project = tsconfigProject(
			compiler,
			`${workspaceFixture}/tsconfig.app.json`,
			workspaceFiles(0),
			dependencySourceFiles()
		);

		expect(project.program()?.getSourceFile(`${workspaceFixture}/app/card.ts`)).toBeDefined();
	});

	it("tells whether the tsconfig file lists a file", () => {
		expect.assertions(1);

		const project = tsconfigProject(
			compiler,
			`${workspaceFixture}/tsconfig.app.json`,
			workspaceFiles(0),
			dependencySourceFiles()
		);

		expect([
			project.lists(`${workspaceFixture}/app/card.ts`),
			project.lists(`${workspaceFixture}/spec/harness.ts`)
		]).toStrictEqual([true, false]);
	});

	it("gives the same program while neither its files nor its configuration change", () => {
		expect.assertions(1);

		const project = tsconfigProject(
			compiler,
			`${workspaceFixture}/tsconfig.spec.json`,
			workspaceFiles(0),
			dependencySourceFiles()
		);

		expect(project.program()).toBe(project.program());
	});

	it("adds a file created since to the next program once its roots are reloaded", () => {
		expect.assertions(2);

		withTemporaryDirectory(tmpdir(), FILES, (directory) => {
			const project = tsconfigProject(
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

	describe("when its configuration changes", () => {
		it("compiles with the options the tsconfig file has now", () => {
			expect.assertions(1);

			const strict = withTemporaryDirectory(tmpdir(), FILES, (directory) => {
				const project = tsconfigProject(
					compiler,
					`${directory}/tsconfig.json`,
					workspaceFiles(0),
					dependencySourceFiles()
				);
				const before = isStrict(project);
				writeFileLater(
					`${directory}/tsconfig.json`,
					'{ "compilerOptions": { "strict": true }, "include": ["*.ts"] }'
				);

				return [before, isStrict(project)];
			});

			expect(strict).toStrictEqual([undefined, true]);
		});

		it("compiles with the options a file the tsconfig file extends has now", () => {
			expect.assertions(1);

			const strict = withTemporaryDirectory(tmpdir(), FILES, (directory) => {
				const project = tsconfigProject(
					compiler,
					`${directory}/tsconfig.json`,
					workspaceFiles(0),
					dependencySourceFiles()
				);
				const before = isStrict(project);
				writeFileLater(`${directory}/tsconfig.base.json`, STRICT_BASE);

				return [before, isStrict(project)];
			});

			expect(strict).toStrictEqual([undefined, true]);
		});

		it("keeps the source files of the dependencies it read", () => {
			expect.assertions(2);

			withTemporaryDirectory(tmpdir(), FILES, (directory) => {
				const project = tsconfigProject(
					compiler,
					`${directory}/tsconfig.json`,
					workspaceFiles(0),
					dependencySourceFiles()
				);
				const before = defaultLibrary(project.program());
				writeFileLater(
					`${directory}/tsconfig.json`,
					'{ "extends": "./tsconfig.base.json", "compilerOptions": { "noUnusedLocals": true }, "include": ["*.ts"] }'
				);

				expect(before).toBeDefined();
				expect(defaultLibrary(project.program())).toBe(before);
			});
		});

		it("lists the files the tsconfig file has now", () => {
			expect.assertions(1);

			const files = { ...FILES, "panel.ts": "export const panel = 1;" };
			const listed = withTemporaryDirectory(tmpdir(), files, (directory) => {
				const project = tsconfigProject(
					compiler,
					`${directory}/tsconfig.json`,
					workspaceFiles(0),
					dependencySourceFiles()
				);
				const before = project.lists(`${directory}/card.ts`);
				writeFileLater(
					`${directory}/tsconfig.json`,
					'{ "extends": "./tsconfig.base.json", "files": ["panel.ts"] }'
				);

				return [before, project.lists(`${directory}/card.ts`)];
			});

			expect(listed).toStrictEqual([true, false]);
		});

		it("keeps the configuration for the disk check interval", () => {
			expect.assertions(1);

			const strict = withTemporaryDirectory(tmpdir(), FILES, (directory) => {
				const project = tsconfigProject(
					compiler,
					`${directory}/tsconfig.json`,
					workspaceFiles(60_000),
					dependencySourceFiles()
				);
				isStrict(project);
				writeFileLater(`${directory}/tsconfig.base.json`, STRICT_BASE);

				return isStrict(project);
			});

			expect(strict).toBeUndefined();
		});
	});

	describe("release", () => {
		it("compiles the project from the start the next time it is used, with the same dependencies", () => {
			expect.assertions(2);

			const project = tsconfigProject(
				compiler,
				`${workspaceFixture}/tsconfig.app.json`,
				workspaceFiles(0),
				dependencySourceFiles()
			);
			const before = project.program();

			project.release();

			const after = project.program();

			expect(after).not.toBe(before);
			expect(defaultLibrary(after)).toBe(defaultLibrary(before));
		});

		it("makes the dependencies only the project read unused", () => {
			expect.assertions(1);

			const dependencies = dependencySourceFiles();
			const project = tsconfigProject(
				compiler,
				`${workspaceFixture}/tsconfig.app.json`,
				workspaceFiles(0),
				dependencies
			);
			const before = defaultLibrary(project.program());

			project.release();
			dependencies.forgetUnused();

			expect(defaultLibrary(project.program())).not.toBe(before);
		});

		it("makes the dependencies only a configuration it replaced read unused", () => {
			expect.assertions(1);

			const kept = withTemporaryDirectory(tmpdir(), FILES, (directory) => {
				const dependencies = dependencySourceFiles();
				const project = tsconfigProject(
					compiler,
					`${directory}/tsconfig.json`,
					workspaceFiles(0),
					dependencies
				);
				const before = defaultLibrary(project.program());

				writeFileLater(`${directory}/tsconfig.base.json`, BASE.replace('"types"', '"target":"ES2015","types"'));
				project.program();
				dependencies.forgetUnused();
				writeFileLater(`${directory}/tsconfig.base.json`, BASE);

				const next = tsconfigProject(compiler, `${directory}/tsconfig.json`, workspaceFiles(0), dependencies);

				return defaultLibrary(next.program()) === before;
			});

			expect(kept).toBe(false);
		});
	});

	describe("when its tsconfig file cannot be used", () => {
		it("throws from the program, naming the tsconfig file", () => {
			expect.assertions(1);

			const compile = (): unknown =>
				withTemporaryDirectory(tmpdir(), { ...FILES, "tsconfig.json": "{ " }, (directory) =>
					tsconfigProject(
						compiler,
						`${directory}/tsconfig.json`,
						workspaceFiles(0),
						dependencySourceFiles()
					).program()
				);

			expect(compile).toThrow(/^The TypeScript project of .*\/tsconfig\.json cannot be read: /u);
		});

		it("throws once the tsconfig file is broken, until it is fixed", () => {
			expect.assertions(3);

			withTemporaryDirectory(tmpdir(), FILES, (directory) => {
				const project = tsconfigProject(
					compiler,
					`${directory}/tsconfig.json`,
					workspaceFiles(0),
					dependencySourceFiles()
				);
				project.program();
				writeFileLater(`${directory}/tsconfig.base.json`, "{ ");

				expect(() => project.program()).toThrow("cannot be read");
				expect(() => project.program()).toThrow("cannot be read");

				writeFileLater(`${directory}/tsconfig.base.json`, STRICT_BASE);

				expect(isStrict(project)).toBe(true);
			});
		});
	});
});
