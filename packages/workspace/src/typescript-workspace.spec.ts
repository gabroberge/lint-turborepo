import { withTemporaryDirectory, writeFileLater } from "@gabroberge/oxlint-testing";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename } from "node:path";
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

const OPTIONS = { module: "ESNext", moduleResolution: "bundler", noEmit: true, types: [] };
const WRAPPED_CARD = 'import { wrapped } from "wrapper";\nexport const title = wrapped;';
const WRAPPED_LENGTH_CARD = 'import { wrapped } from "wrapper";\nexport const title = wrapped.length;';

/**
 * Two projects whose tsconfig files sit side by side and map `shape` to
 * different files, over a dependency that imports `shape`.
 */
const MAPPED_WORKSPACE = {
	"app/card.ts": WRAPPED_CARD,
	"node_modules/wrapper/index.d.ts": 'import type { Shape } from "shape";\nexport declare const wrapped: Shape;',
	"shapes/round.ts": 'export type Shape = "round";',
	"shapes/square.ts": 'export type Shape = "square";',
	"tool/card.ts": WRAPPED_CARD,
	"tool/label.ts": 'import { wrapped } from "wrapper";\nexport const label: "round" = wrapped;',
	"tsconfig.app.json": JSON.stringify({
		compilerOptions: { ...OPTIONS, paths: { shape: ["./shapes/round"] } },
		include: ["app/*.ts"]
	}),
	"tsconfig.json":
		'{ "files": [], "references": [{ "path": "./tsconfig.app.json" }, { "path": "./tsconfig.tool.json" }] }',
	"tsconfig.tool.json": JSON.stringify({
		compilerOptions: { ...OPTIONS, paths: { shape: ["./shapes/square"] } },
		include: ["tool/*.ts"]
	})
};

const MODEL_IMPORT = 'import { model } from "../shared/model";';

/**
 * Two projects the `tsconfig.json` references in the order `loose`,
 * `strict`, told apart by their `strict` option. Both list the files of
 * `both` and import `shared/model.ts`, which neither lists, and `loose`
 * imports a file that `strict` lists.
 */
const PRECEDENCE_WORKSPACE = {
	"both/common.ts": "export const common = 1;",
	"loose/card.ts": `import { label } from "../strict/label";\n${MODEL_IMPORT}\nexport const card = [label, model];`,
	"shared/model.ts": MODEL,
	"strict/label.ts": 'export const label = "label";',
	"strict/panel.ts": `${MODEL_IMPORT}\nexport const panel = model;`,
	"tsconfig.json":
		'{ "files": [], "references": [{ "path": "./tsconfig.loose.json" }, { "path": "./tsconfig.strict.json" }] }',
	"tsconfig.loose.json": JSON.stringify({
		compilerOptions: { ...OPTIONS, strict: false },
		include: ["loose/*.ts", "both/*.ts"]
	}),
	"tsconfig.strict.json": JSON.stringify({
		compilerOptions: { ...OPTIONS, strict: true },
		include: ["strict/*.ts", "both/*.ts"]
	})
};

const LIBRARY_CARD = 'import { value } from "library";\nexport const title = value;';
const LIBRARY_PROJECT = JSON.stringify({ compilerOptions: OPTIONS, include: ["*.ts"] });

/** Two projects with the same options, each with its own installed version of `library`. */
const VERSIONED_WORKSPACE = {
	"app/card.ts": LIBRARY_CARD,
	"app/node_modules/library/index.d.ts": "export declare const value: string;",
	"app/node_modules/library/package.json": '{ "name": "library", "types": "index.d.ts", "version": "1.0.0" }',
	"app/tsconfig.json": LIBRARY_PROJECT,
	"tool/card.ts": LIBRARY_CARD,
	"tool/node_modules/library/index.d.ts": "export declare const value: number;",
	"tool/node_modules/library/package.json": '{ "name": "library", "types": "index.d.ts", "version": "2.0.0" }',
	"tool/tsconfig.json": LIBRARY_PROJECT
};

const SHARED_MODEL_CARD = 'import { model } from "../shared/model";\nexport const title = model.name;';

/** Two projects, referenced by the same tsconfig file, whose files import the same file of neither. */
const SHARED_MODEL_WORKSPACE = {
	"app/card.ts": SHARED_MODEL_CARD,
	"shared/model.ts": MODEL,
	"tool/card.ts": SHARED_MODEL_CARD,
	"tsconfig.app.json": JSON.stringify({ compilerOptions: OPTIONS, include: ["app/*.ts"] }),
	"tsconfig.json":
		'{ "files": [], "references": [{ "path": "./tsconfig.app.json" }, { "path": "./tsconfig.tool.json" }] }',
	"tsconfig.tool.json": JSON.stringify({ compilerOptions: OPTIONS, include: ["tool/*.ts"] })
};

interface Rebuild {
	/** The errors of a file the kept program had not checked before the other project compiled again. */
	keptErrors: string[];
	keptProgram: boolean;
	keptTitle: string | undefined;
	rebuiltTitle: string | undefined;
}

/**
 * What the two projects of the mapped workspace give once both are compiled
 * and `change` gave the program of `app/card.ts` again, while nothing of
 * the `tool` project changed. A `change` that changes nothing gives the
 * control: what the `tool` project gives when `app` is not compiled again.
 */
function afterRebuild(change: (workspace: TypescriptWorkspace, card: string) => ts.Program | null): Rebuild {
	return withTemporaryDirectory(tmpdir(), MAPPED_WORKSPACE, (directory) => {
		const workspace = typescriptWorkspace(() => ts, 0);
		const toolCard = `${directory}/tool/card.ts`;
		const tool = programOnDisk(workspace, toolCard);

		titleType(workspace, `${directory}/app`);
		const rebuilt = change(workspace, `${directory}/app/card.ts`);
		const kept = programOnDisk(workspace, toolCard);

		return {
			keptErrors: errors(kept, `${directory}/tool/label.ts`),
			keptProgram: kept === tool,
			keptTitle: typeOfVariable(kept, toolCard, "title"),
			rebuiltTitle: typeOfVariable(rebuilt, `${directory}/app/card.ts`, "title")
		};
	});
}

/** The messages of the errors the program finds in `file`. */
function errors(program: ts.Program | null, file: string): string[] {
	const sourceFile = program?.getSourceFile(file);
	if (program === null || sourceFile === undefined) {
		return [];
	}

	return program
		.getSemanticDiagnostics(sourceFile)
		.map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"));
}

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
			["the project that lists a file, not an earlier one that imports it", "strict/label.ts", true],
			["the first of two projects that list a file", "both/common.ts", false],
			["the first project that imports a file none lists", "shared/model.ts", false]
		])("compiles a file with the options of %s", (_name, name, strict) => {
			expect.assertions(1);

			const compiledStrict = withTemporaryDirectory(tmpdir(), PRECEDENCE_WORKSPACE, (directory) => {
				const workspace = typescriptWorkspace(() => ts, 0);

				return programOnDisk(workspace, `${directory}/${name}`)?.getCompilerOptions().strict;
			});

			expect(compiledStrict).toBe(strict);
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

	describe("the dependencies of two projects", () => {
		it("gives both projects the same source files for a dependency and for the default libraries", () => {
			expect.assertions(1);

			const shared = withTemporaryDirectory(tmpdir(), MAPPED_WORKSPACE, (directory) => {
				const workspace = typescriptWorkspace(() => ts, 0);
				const appFiles = programOnDisk(workspace, `${directory}/app/card.ts`)?.getSourceFiles() ?? [];
				const toolFiles = programOnDisk(workspace, `${directory}/tool/card.ts`)?.getSourceFiles() ?? [];

				return appFiles
					.filter((sourceFile) => toolFiles.includes(sourceFile))
					.map((sourceFile) => basename(sourceFile.fileName));
			});

			expect([shared.includes("index.d.ts"), shared.includes("lib.es5.d.ts")]).toStrictEqual([true, true]);
		});

		it("types each project with what its own path mapping gives the import of a shared dependency", () => {
			expect.assertions(1);

			const types = withTemporaryDirectory(tmpdir(), MAPPED_WORKSPACE, (directory) => {
				const workspace = typescriptWorkspace(() => ts, 0);

				return [titleType(workspace, `${directory}/app`), titleType(workspace, `${directory}/tool`)];
			});

			expect(types).toStrictEqual(['"round"', '"square"']);
		});

		it("types each project with the version of a package installed for it", () => {
			expect.assertions(1);

			const types = withTemporaryDirectory(tmpdir(), VERSIONED_WORKSPACE, (directory) => {
				const workspace = typescriptWorkspace(() => ts, 0);

				return [titleType(workspace, `${directory}/app`), titleType(workspace, `${directory}/tool`)];
			});

			expect(types).toStrictEqual(["string", "number"]);
		});

		it.each<[string, (workspace: TypescriptWorkspace, card: string) => ts.Program | null]>([
			["an unsaved edit", (workspace, card) => workspace.program(card, WRAPPED_LENGTH_CARD)],
			[
				"a change on disk",
				(workspace, card) => {
					writeFileLater(card, WRAPPED_LENGTH_CARD);

					return programOnDisk(workspace, card);
				}
			]
		])("keeps the program and the types of a project while %s compiles another again", (_name, change) => {
			expect.assertions(2);

			const control = afterRebuild(programOnDisk);

			expect(control).toStrictEqual({
				keptErrors: ["Type '\"square\"' is not assignable to type '\"round\"'."],
				keptProgram: true,
				keptTitle: '"square"',
				rebuiltTitle: '"round"'
			});
			expect(afterRebuild(change)).toStrictEqual({ ...control, rebuiltTitle: "number" });
		});
	});

	describe("a project whose tsconfig file was removed", () => {
		it("is compiled again, with the same types, once the tsconfig file is back", () => {
			expect.assertions(1);

			const compiled = withTemporaryDirectory(tmpdir(), VERSIONED_WORKSPACE, (directory) => {
				const workspace = typescriptWorkspace(() => ts, 0);
				const card = `${directory}/app/card.ts`;
				const first = programOnDisk(workspace, card);

				rmSync(`${directory}/app/tsconfig.json`);
				titleType(workspace, `${directory}/tool`);
				writeFileSync(`${directory}/app/tsconfig.json`, LIBRARY_PROJECT);

				const second = programOnDisk(workspace, card);

				return [second === first, typeOfVariable(first, card, "title"), typeOfVariable(second, card, "title")];
			});

			expect(compiled).toStrictEqual([false, "string", "string"]);
		});

		it("leaves the program, the unsaved buffers and the change detection of another project as they were", () => {
			expect.assertions(1);

			const kept = withTemporaryDirectory(tmpdir(), VERSIONED_WORKSPACE, (directory) => {
				const workspace = typescriptWorkspace(() => ts, 0);
				const card = `${directory}/tool/card.ts`;
				const first = programOnDisk(workspace, card);

				titleType(workspace, `${directory}/app`);
				rmSync(`${directory}/app/tsconfig.json`);

				const second = programOnDisk(workspace, card);
				const unsaved = workspace.program(card, "export const title = true;");

				writeFileLater(card, "export const title = 1;");

				return [
					second === first,
					typeOfVariable(unsaved, card, "title"),
					typeOfVariable(programOnDisk(workspace, card), card, "title")
				];
			});

			expect(kept).toStrictEqual([true, "true", "1"]);
		});
	});

	describe("a released project", () => {
		it.each<[string, (workspace: TypescriptWorkspace) => void, boolean]>([
			["keeps the source files of its dependencies", () => undefined, true],
			[
				"reads its dependencies again once the unused ones are forgotten",
				(workspace) => {
					workspace.forgetUnusedDependencies();
				},
				false
			]
		])("is compiled again with the same types, and %s", (_name, afterRelease, keepsLibrary) => {
			expect.assertions(1);

			const compiled = withTemporaryDirectory(tmpdir(), VERSIONED_WORKSPACE, (directory) => {
				const workspace = typescriptWorkspace(() => ts, 0);
				const card = `${directory}/app/card.ts`;
				const library = `${directory}/app/node_modules/library/index.d.ts`;
				const first = programOnDisk(workspace, card);

				workspace.releaseProject(`${directory}/app/tsconfig.json`);
				afterRelease(workspace);

				const second = programOnDisk(workspace, card);

				return [
					second === first,
					typeOfVariable(second, card, "title"),
					second?.getSourceFile(library) === first?.getSourceFile(library)
				];
			});

			expect(compiled).toStrictEqual([false, "string", keepsLibrary]);
		});

		it("leaves the program of another project as it was", () => {
			expect.assertions(1);

			const kept = withTemporaryDirectory(tmpdir(), VERSIONED_WORKSPACE, (directory) => {
				const workspace = typescriptWorkspace(() => ts, 0);
				const card = `${directory}/tool/card.ts`;
				const first = programOnDisk(workspace, card);

				titleType(workspace, `${directory}/app`);
				workspace.releaseProject(`${directory}/app/tsconfig.json`);
				workspace.forgetUnusedDependencies();

				return programOnDisk(workspace, card) === first;
			});

			expect(kept).toBe(true);
		});
	});

	describe("the unsaved buffer of a file two projects read", () => {
		it("stays when one of the projects is released, for the other project and for the one compiled again", () => {
			expect.assertions(1);

			const types = withTemporaryDirectory(tmpdir(), SHARED_MODEL_WORKSPACE, (directory) => {
				const workspace = typescriptWorkspace(() => ts, 0);

				titleType(workspace, `${directory}/app`);
				titleType(workspace, `${directory}/tool`);
				workspace.program(`${directory}/shared/model.ts`, NUMBERED_MODEL);
				workspace.releaseProject(`${directory}/tsconfig.app.json`);

				return [titleType(workspace, `${directory}/tool`), titleType(workspace, `${directory}/app`)];
			});

			expect(types).toStrictEqual(["number", "number"]);
		});
	});

	describe("reset", () => {
		it("reads from disk again a file that was linted with an unsaved text", () => {
			expect.assertions(1);

			const types = withTemporaryDirectory(tmpdir(), CARD_PROJECT, (project) => {
				const workspace = typescriptWorkspace(() => ts, 0);

				workspace.program(`${project}/model.ts`, NUMBERED_MODEL);
				const unsaved = titleType(workspace, project);

				workspace.reset();

				return [unsaved, titleType(workspace, project)];
			});

			expect(types).toStrictEqual(["number", "string"]);
		});

		it("reads from disk again a file saved within the disk check interval", () => {
			expect.assertions(1);

			const types = withTemporaryDirectory(tmpdir(), CARD_PROJECT, (project) => {
				const workspace = typescriptWorkspace(() => ts, 60_000);
				const before = titleType(workspace, project);

				writeFileLater(`${project}/model.ts`, NUMBERED_MODEL);
				workspace.reset();

				return [before, titleType(workspace, project)];
			});

			expect(types).toStrictEqual(["string", "number"]);
		});

		it("compiles every project again, with the same source files for their dependencies", () => {
			expect.assertions(1);

			const compiled = withTemporaryDirectory(tmpdir(), VERSIONED_WORKSPACE, (directory) => {
				const workspace = typescriptWorkspace(() => ts, 0);
				const card = `${directory}/app/card.ts`;
				const library = `${directory}/app/node_modules/library/index.d.ts`;
				const first = programOnDisk(workspace, card);
				const tool = programOnDisk(workspace, `${directory}/tool/card.ts`);

				workspace.reset();

				const second = programOnDisk(workspace, card);

				return [
					second === first,
					programOnDisk(workspace, `${directory}/tool/card.ts`) === tool,
					typeOfVariable(second, card, "title"),
					first?.getSourceFile(library) !== undefined,
					second?.getSourceFile(library) === first?.getSourceFile(library)
				];
			});

			expect(compiled).toStrictEqual([false, false, "string", true, true]);
		});

		it("changes nothing in a workspace that has compiled no project", () => {
			expect.assertions(1);

			const type = withTemporaryDirectory(tmpdir(), CARD_PROJECT, (project) => {
				const workspace = typescriptWorkspace(() => ts, 0);

				workspace.reset();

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
