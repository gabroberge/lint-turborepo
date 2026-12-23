import { withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import type { ProjectWorkspace } from "./project-workspace";
import { projectWorkspace } from "./project-workspace";
import type { ProjectCompiler } from "./project/project-compiler";
import { workspaceFixture } from "./testing/workspace-fixture";
import { typescriptCompiler } from "./typescript/typescript-compiler";

interface Resolution {
	/** The root files of each program built, in the order they were built. */
	built: string[][];
	/** The root files of the program that holds the file, `null` when none does. */
	roots: string[] | null;
}

const OPTIONS = { module: "ESNext", moduleResolution: "bundler", noEmit: true, types: [] };

/**
 * Three projects the `tsconfig.json` references in the order `first`,
 * `second`, `third`, none importing a file of another. `second` imports a
 * file of `shared`, which no project lists.
 */
const ORDERED_WORKSPACE = {
	"first/one.ts": "export const one = 1;",
	"second/two.ts": 'import { model } from "../shared/model";\nexport const two = model;',
	"shared/model.ts": "export const model = 1;",
	"third/three.ts": "export const three = 3;",
	"tsconfig.first.json": JSON.stringify({ compilerOptions: OPTIONS, include: ["first/*.ts"] }),
	"tsconfig.json": JSON.stringify({
		files: [],
		references: [
			{ path: "./tsconfig.first.json" },
			{ path: "./tsconfig.second.json" },
			{ path: "./tsconfig.third.json" }
		]
	}),
	"tsconfig.second.json": JSON.stringify({ compilerOptions: OPTIONS, include: ["second/*.ts"] }),
	"tsconfig.third.json": JSON.stringify({ compilerOptions: OPTIONS, include: ["third/*.ts"] })
};

/**
 * Three projects the `tsconfig.json` references in the order `app`, `tool`,
 * `spec`. `app` imports a file of `tool`, and `spec` a file of `shared`,
 * which no project lists.
 */
const REFERENCED_WORKSPACE = {
	"app/card.ts": 'import { label } from "../tool/label";\nexport const card = label;',
	"shared/model.ts": "export const model = 1;",
	"shared/orphan.ts": "export {};",
	"spec/harness.ts": 'import { model } from "../shared/model";\nexport const harness = model;',
	"tool/label.ts": 'export const label = "label";',
	"tsconfig.app.json": JSON.stringify({ compilerOptions: OPTIONS, include: ["app/*.ts"] }),
	"tsconfig.json": JSON.stringify({
		files: [],
		references: [
			{ path: "./tsconfig.app.json" },
			{ path: "./tsconfig.tool.json" },
			{ path: "./tsconfig.spec.json" }
		]
	}),
	"tsconfig.spec.json": JSON.stringify({ compilerOptions: OPTIONS, include: ["spec/*.ts"] }),
	"tsconfig.tool.json": JSON.stringify({ compilerOptions: OPTIONS, include: ["tool/*.ts"] })
};
const compiler = typescriptCompiler(() => ts);

/**
 * The programs a new workspace over a directory holding `files` builds to
 * find the project of the file `name`, and the one that holds it.
 */
function resolutionIn(files: Readonly<Record<string, string>>, name: string): Resolution {
	return withTemporaryDirectory(tmpdir(), files, (directory) => {
		const built: string[][] = [];
		const inDirectory = (paths: readonly string[]): string[] => paths.map((file) => relative(directory, file));
		const counting: ProjectCompiler<ts.Program> = {
			...compiler,
			createProgram: (configuration, host, previous) => {
				built.push(inDirectory(configuration.rootNames));

				return compiler.createProgram(configuration, host, previous);
			}
		};
		const workspace = projectWorkspace(counting, 0);
		const file = `${directory}/${name}`;
		const roots = workspace.inProject(file, readFileSync(file, "utf8"), (program) => {
			if (program.getSourceFile(file) === undefined) {
				return null;
			}

			return inDirectory(program.getRootFileNames());
		});

		return { built, roots };
	});
}

/** The resolution of the file `name` in the referenced workspace. */
function resolutionOf(name: string): Resolution {
	return resolutionIn(REFERENCED_WORKSPACE, name);
}

/** The root files of the first program of `file` that holds `wanted`, with the file linted as saved on disk. */
function rootsHolding(workspace: ProjectWorkspace<ts.Program>, file: string, wanted: string): string[] | null {
	return workspace.inProject(file, readFileSync(file, "utf8"), (program) => {
		if (program.getSourceFile(wanted) === undefined) {
			return null;
		}

		return program.getRootFileNames().map((root) => root.slice(workspaceFixture.length));
	});
}

describe(projectWorkspace, { timeout: 60_000 }, () => {
	describe("inProject", () => {
		it("gives what the read gives for the first project it gives something for", () => {
			expect.assertions(1);

			const workspace = projectWorkspace(
				typescriptCompiler(() => ts),
				0
			);
			const card = `${workspaceFixture}/app/card.ts`;

			expect(rootsHolding(workspace, card, card)).toStrictEqual(["/app/card.ts", "/app/model.ts"]);
		});

		it("goes on to the next project when the read gives nothing for a program", () => {
			expect.assertions(1);

			const workspace = projectWorkspace(
				typescriptCompiler(() => ts),
				0
			);
			const harness = `${workspaceFixture}/spec/harness.ts`;

			expect(rootsHolding(workspace, `${workspaceFixture}/app/card.ts`, harness)).toStrictEqual([
				"/spec/harness.ts"
			]);
		});

		it("gives nothing when the read gives nothing for any program", () => {
			expect.assertions(1);

			const workspace = projectWorkspace(
				typescriptCompiler(() => ts),
				0
			);
			const card = `${workspaceFixture}/app/card.ts`;

			expect(rootsHolding(workspace, card, `${workspaceFixture}/missing.ts`)).toBeNull();
		});

		it("reads the text the file is linted with", () => {
			expect.assertions(1);

			const workspace = projectWorkspace(
				typescriptCompiler(() => ts),
				0
			);
			const card = `${workspaceFixture}/app/card.ts`;
			const text = workspace.inProject(
				card,
				"export {};",
				(program) => program.getSourceFile(card)?.text ?? null
			);

			expect(text).toBe("export {};");
		});
	});

	describe("the programs built to find a project", () => {
		it("builds only the program of the referenced project that lists the file", () => {
			expect.assertions(1);

			expect(resolutionOf("spec/harness.ts")).toStrictEqual({
				built: [["spec/harness.ts"]],
				roots: ["spec/harness.ts"]
			});
		});

		it("builds the programs of the candidates in order for a file that only an import brings in", () => {
			expect.assertions(1);

			expect(resolutionOf("shared/model.ts")).toStrictEqual({
				built: [["app/card.ts"], ["tool/label.ts"], ["spec/harness.ts"]],
				roots: ["spec/harness.ts"]
			});
		});

		it("gives the project that lists a file, not one referenced before it that imports the file", () => {
			expect.assertions(1);

			expect(resolutionOf("tool/label.ts")).toStrictEqual({
				built: [["tool/label.ts"]],
				roots: ["tool/label.ts"]
			});
		});

		it("builds every candidate for a file no project holds", () => {
			expect.assertions(1);

			expect(resolutionOf("shared/orphan.ts")).toStrictEqual({
				built: [["app/card.ts"], ["tool/label.ts"], ["spec/harness.ts"]],
				roots: null
			});
		});
	});

	describe("a tsconfig file that cannot be read", () => {
		it.each([
			["a file its project lists", "before", "second/two.ts", "tsconfig.first.json"],
			["a file its project lists", "of", "second/two.ts", "tsconfig.second.json"],
			["a file only an import brings in", "before", "shared/model.ts", "tsconfig.first.json"],
			["a file only an import brings in", "of", "shared/model.ts", "tsconfig.second.json"]
		])("throws for %s when it is the one %s that project", (_kind, _position, name, unreadable) => {
			expect.assertions(1);

			const resolve = (): Resolution => resolutionIn({ ...ORDERED_WORKSPACE, [unreadable]: "{ " }, name);

			expect(resolve).toThrow(`${unreadable} cannot be read`);
		});

		it("is not read after the project that lists the file", () => {
			expect.assertions(1);

			const files = { ...ORDERED_WORKSPACE, "tsconfig.third.json": "{ " };

			expect(resolutionIn(files, "second/two.ts")).toStrictEqual({
				built: [["second/two.ts"]],
				roots: ["second/two.ts"]
			});
		});

		it("does not throw after the project that an import brings the file into", () => {
			expect.assertions(1);

			const files = { ...ORDERED_WORKSPACE, "tsconfig.third.json": "{ " };

			expect(resolutionIn(files, "shared/model.ts")).toStrictEqual({
				built: [["first/one.ts"], ["second/two.ts"]],
				roots: ["second/two.ts"]
			});
		});

		it("leaves a file it may list to a project referenced before it that imports the file", () => {
			expect.assertions(1);

			const files = { ...REFERENCED_WORKSPACE, "tsconfig.tool.json": "{ " };

			expect(resolutionIn(files, "tool/label.ts")).toStrictEqual({
				built: [["app/card.ts"]],
				roots: ["app/card.ts"]
			});
		});
	});
});
