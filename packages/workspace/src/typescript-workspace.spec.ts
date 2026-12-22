import { withTemporaryDirectory, writeFileLater } from "@gabroberge/oxlint-testing";
import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { nestMonorepoFixture } from "./testing/nest-monorepo-fixture";
import { workspaceFixture } from "./testing/workspace-fixture";
import type { TypescriptWorkspace } from "./typescript-workspace";
import { typescriptWorkspace } from "./typescript-workspace";

const MODEL = 'export const model = { name: "model" };';
const NUMBERED_MODEL = "export const model = { name: 1 };";
const CARD_PROJECT = {
	"card.ts": 'import { model } from "./model";\nexport const title = model.name;',
	"model.ts": MODEL,
	"tsconfig.json": '{ "compilerOptions": { "types": [] }, "include": ["*.ts"] }'
};

/** The program a workspace gives for the file as saved on disk. */
function programOnDisk(workspace: TypescriptWorkspace, file: string): ts.Program | null {
	return workspace.program(file, readFileSync(file, "utf8"));
}

/** The type a workspace gives the `title` that `card.ts` declares in `project`, linted as saved on disk. */
function titleType(workspace: TypescriptWorkspace, project: string): string | undefined {
	return typeOfVariable(programOnDisk(workspace, `${project}/card.ts`), `${project}/card.ts`, "title");
}

/**
 * The type the program infers for the variable `name` that `file` declares
 * at its top level, exported or not, as TypeScript prints it.
 */
function typeOfVariable(program: ts.Program | null, file: string, name: string): string | undefined {
	const sourceFile = program?.getSourceFile(file);
	if (program === null || sourceFile === undefined) {
		return undefined;
	}

	const declaration = sourceFile.statements
		.filter((statement) => ts.isVariableStatement(statement))
		.flatMap((statement) => statement.declarationList.declarations)
		.find((candidate) => ts.isIdentifier(candidate.name) && candidate.name.text === name);
	if (declaration === undefined) {
		return undefined;
	}

	const checker = program.getTypeChecker();

	return checker.typeToString(checker.getTypeAtLocation(declaration.name));
}

describe(typescriptWorkspace, { timeout: 60_000 }, () => {
	describe("project resolution", () => {
		it("gives the program of the project that holds the file", () => {
			expect.assertions(1);

			const card = `${workspaceFixture}/app/card.ts`;
			const program = programOnDisk(
				typescriptWorkspace(() => ts, 0),
				card
			);

			expect(typeOfVariable(program, card, "title")).toBe("string");
		});

		it("gives the program of a project the nearest tsconfig.json references after another", () => {
			expect.assertions(1);

			const harness = `${workspaceFixture}/spec/harness.ts`;
			const program = programOnDisk(
				typescriptWorkspace(() => ts, 0),
				harness
			);

			expect(program?.getRootFileNames()).toStrictEqual([harness]);
		});

		it("gives the same program for two files of a project", () => {
			expect.assertions(1);

			const workspace = typescriptWorkspace(() => ts, 0);
			const program = programOnDisk(workspace, `${workspaceFixture}/app/card.ts`);

			expect(programOnDisk(workspace, `${workspaceFixture}/app/model.ts`)).toBe(program);
		});

		it.each([
			["a file no project of its workspace includes", `${workspaceFixture}/notes/orphan.ts`],
			["a file outside any project", "/outside/card.ts"]
		])("gives no program for %s", (_name, file) => {
			expect.assertions(1);

			expect(typescriptWorkspace(() => ts, 0).program(file, "")).toBeNull();
		});
	});

	describe("loading of TypeScript", () => {
		it("does not ask for TypeScript when the workspace is created", () => {
			expect.assertions(1);

			let asked = 0;

			typescriptWorkspace(() => {
				asked += 1;

				return ts;
			}, 0);

			expect(asked).toBe(0);
		});

		it("does not ask for TypeScript for a file outside any project", () => {
			expect.assertions(1);

			let asked = 0;
			const workspace = typescriptWorkspace(() => {
				asked += 1;

				return ts;
			}, 0);

			workspace.program("/outside/card.ts", "");

			expect(asked).toBe(0);
		});
	});

	describe("unsaved buffers", () => {
		it("types a file against the unsaved text of a file it imports", () => {
			expect.assertions(1);

			const type = withTemporaryDirectory(tmpdir(), CARD_PROJECT, (project) => {
				const workspace = typescriptWorkspace(() => ts, 0);

				workspace.program(`${project}/model.ts`, NUMBERED_MODEL);

				return titleType(workspace, project);
			});

			expect(type).toBe("number");
		});

		it("gives the unsaved text of the linted file in its program", () => {
			expect.assertions(1);

			const text = withTemporaryDirectory(tmpdir(), CARD_PROJECT, (project) => {
				const workspace = typescriptWorkspace(() => ts, 0);
				const program = workspace.program(`${project}/model.ts`, NUMBERED_MODEL);

				return program?.getSourceFile(`${project}/model.ts`)?.text;
			});

			expect(text).toBe(NUMBERED_MODEL);
		});

		it("goes back to the file on disk once it is linted as saved", () => {
			expect.assertions(1);

			const type = withTemporaryDirectory(tmpdir(), CARD_PROJECT, (project) => {
				const workspace = typescriptWorkspace(() => ts, 0);

				workspace.program(`${project}/model.ts`, NUMBERED_MODEL);
				workspace.program(`${project}/model.ts`, MODEL);

				return titleType(workspace, project);
			});

			expect(type).toBe("string");
		});
	});

	describe("changes on disk", () => {
		it("sees a file saved since the project was compiled", () => {
			expect.assertions(2);

			withTemporaryDirectory(tmpdir(), CARD_PROJECT, (project) => {
				const workspace = typescriptWorkspace(() => ts, 0);

				expect(titleType(workspace, project)).toBe("string");

				writeFileLater(`${project}/model.ts`, NUMBERED_MODEL);

				expect(titleType(workspace, project)).toBe("number");
			});
		});

		it("gives the program of a file created since the project was compiled", () => {
			expect.assertions(1);

			const type = withTemporaryDirectory(tmpdir(), CARD_PROJECT, (project) => {
				const workspace = typescriptWorkspace(() => ts, 0);
				const panel = `${project}/panel.ts`;

				titleType(workspace, project);
				writeFileSync(panel, "export const panel = true;");

				return typeOfVariable(programOnDisk(workspace, panel), panel, "panel");
			});

			expect(type).toBe("true");
		});

		it("compiles with the options a tsconfig file saved since has", () => {
			expect.assertions(1);

			const strict = withTemporaryDirectory(tmpdir(), CARD_PROJECT, (project) => {
				const workspace = typescriptWorkspace(() => ts, 0);
				const card = `${project}/card.ts`;
				const before = programOnDisk(workspace, card)?.getCompilerOptions().strict;

				writeFileLater(
					`${project}/tsconfig.json`,
					'{ "compilerOptions": { "strict": true, "types": [] }, "include": ["*.ts"] }'
				);

				return [before, programOnDisk(workspace, card)?.getCompilerOptions().strict];
			});

			expect(strict).toStrictEqual([undefined, true]);
		});

		it("keeps a file read from disk for the disk check interval", () => {
			expect.assertions(1);

			const type = withTemporaryDirectory(tmpdir(), CARD_PROJECT, (project) => {
				const workspace = typescriptWorkspace(() => ts, 60_000);

				titleType(workspace, project);
				writeFileLater(`${project}/model.ts`, NUMBERED_MODEL);

				return titleType(workspace, project);
			});

			expect(type).toBe("string");
		});
	});

	describe("a tsconfig file that cannot be used", () => {
		it("throws, naming the tsconfig file", () => {
			expect.assertions(1);

			const compile = (): unknown =>
				withTemporaryDirectory(tmpdir(), { ...CARD_PROJECT, "tsconfig.json": "{ " }, (project) =>
					titleType(
						typescriptWorkspace(() => ts, 0),
						project
					)
				);

			expect(compile).toThrow(/^The TypeScript project of .*\/tsconfig\.json cannot be read: /u);
		});
	});

	describe("a monorepo laid out by the Nest CLI", () => {
		it("types an application file against the library its root tsconfig.json maps", () => {
			expect.assertions(1);

			const main = `${nestMonorepoFixture}/apps/api/src/main.ts`;
			const program = programOnDisk(
				typescriptWorkspace(() => ts, 0),
				main
			);

			expect(typeOfVariable(program, main, "shared")).toBe("SharedService");
		});

		it("gives the applications and the library one program, the one of the root tsconfig.json", () => {
			expect.assertions(3);

			const workspace = typescriptWorkspace(() => ts, 0);
			const program = programOnDisk(workspace, `${nestMonorepoFixture}/apps/api/src/main.ts`);

			expect(program?.getCompilerOptions()["configFilePath"]).toBe(`${nestMonorepoFixture}/tsconfig.json`);
			expect(programOnDisk(workspace, `${nestMonorepoFixture}/apps/worker/src/main.ts`)).toBe(program);
			expect(programOnDisk(workspace, `${nestMonorepoFixture}/libs/shared/src/shared.service.ts`)).toBe(program);
		});
	});
});
