import { lines, withTemporaryDirectory, writeFileLater } from "@gabroberge/oxlint-testing";
import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import type { AngularWorkspace } from "./angular-workspace";
import { angularWorkspace } from "./angular-workspace";
import { fixturesDir } from "./testing/fixtures-dir";
import { projectFiles } from "./testing/project-files";
import { typeOfName } from "./testing/type-of-name";
import { workspaceFixture } from "./testing/workspace-fixture";

const CARD = lines(
	'import { Component } from "@angular/core";',
	'import { Model } from "./model";',
	'@Component({ selector: "app-card", templateUrl: "./card.html" })',
	"export class Card {",
	"	protected readonly model = new Model();",
	"	protected title(): string {",
	'		return "";',
	"	}",
	"}"
);
const SIGNAL_CARD = CARD.replace(
	'protected title(): string {\n\t\treturn "";\n\t}',
	'protected readonly title = signal("");'
).replace("{ Component }", "{ Component, signal }");
const MODEL = lines("export class Model {", '	readonly name = "model";', "}");
const CARD_PROJECT = projectFiles({
	"card.html": "{{ title() }} {{ model.name }}",
	"card.ts": CARD,
	"model.ts": MODEL
});

/**
 * How many programs a workspace has built after each of the lints `run`
 * makes, in order: every program has a type checker of its own.
 */
function programBuilds(
	workspace: AngularWorkspace,
	run: (lint: (file: string, text: string) => void, lintSaved: (file: string) => void) => void
): number[] {
	const checkers = new Set<unknown>();
	const builds: number[] = [];

	const lint = (file: string, text: string): void => {
		for (const context of workspace.templateContexts(file, text)) {
			checkers.add(context.checker);
		}

		builds.push(checkers.size);
	};

	run(lint, (file) => {
		lint(file, readFileSync(file, "utf8"));
	});

	return builds;
}

/** The types a workspace gives `name` in the file linted with `text`, one per template context. */
function typesIn(workspace: AngularWorkspace, file: string, text: string, name: string): (string | null)[] {
	return workspace.templateContexts(file, text).map((context) => typeOfName(context, name));
}

/** The types a workspace gives `name` in the file as saved on disk, one per template context. */
function typesOnDisk(workspace: AngularWorkspace, file: string, name: string): (string | null)[] {
	return typesIn(workspace, file, readFileSync(file, "utf8"), name);
}

describe(angularWorkspace, { timeout: 60_000 }, () => {
	describe("project resolution", () => {
		it("finds the component of a template file linted before any other file", () => {
			expect.assertions(1);

			const workspace = angularWorkspace(0);

			expect(typesOnDisk(workspace, `${workspaceFixture}/app/card.html`, "title")).toStrictEqual([
				"WritableSignal<string>"
			]);
		});

		it("finds the component of a template file in another directory", () => {
			expect.assertions(1);

			const workspace = angularWorkspace(0);

			expect(typesOnDisk(workspace, `${workspaceFixture}/app/views/remote.html`, "format")).toStrictEqual([
				"() => string"
			]);
		});

		it("finds a component of a project the nearest tsconfig.json references after another", () => {
			expect.assertions(1);

			const workspace = angularWorkspace(0);

			expect(typesOnDisk(workspace, `${workspaceFixture}/spec/harness.ts`, "count")).toStrictEqual(["number"]);
		});

		it.each([
			["a template file no component names", `${workspaceFixture}/app/orphan.html`],
			["a TypeScript file without a component", `${workspaceFixture}/app/model.ts`],
			["a file outside any project", "/outside/card.html"]
		])("gives no context for %s", (_name, file) => {
			expect.assertions(1);

			expect(angularWorkspace(0).templateContexts(file, "")).toStrictEqual([]);
		});
	});

	describe("a template file shared by several components", () => {
		it("gives one context per component, each with its own types", () => {
			expect.assertions(2);

			const contexts = angularWorkspace(0).templateContexts(
				`${workspaceFixture}/app/shared.html`,
				"<p>{{ title() }}</p>"
			);

			expect(contexts.map((context) => context.component)).toStrictEqual(["First", "Second"]);
			expect(contexts.map((context) => typeOfName(context, "title"))).toStrictEqual([
				"WritableSignal<string>",
				"() => string"
			]);
		});
	});

	describe("unsaved buffers", () => {
		it("types the text ESLint lints for a template file, not the file on disk", () => {
			expect.assertions(1);

			const workspace = angularWorkspace(0);
			const card = `${workspaceFixture}/app/card.html`;

			expect(typesIn(workspace, card, "<p>{{ model.name }}</p>", "name")).toStrictEqual(["string"]);
		});

		it("types a template file against the unsaved text of its component", () => {
			expect.assertions(1);

			const types = withTemporaryDirectory(fixturesDir, CARD_PROJECT, (project) => {
				const workspace = angularWorkspace(0);

				workspace.templateContexts(`${project}/card.ts`, SIGNAL_CARD);

				return typesOnDisk(workspace, `${project}/card.html`, "title");
			});

			expect(types).toStrictEqual(["WritableSignal<string>"]);
		});

		it("goes back to the file on disk once it is linted as saved", () => {
			expect.assertions(1);

			const types = withTemporaryDirectory(fixturesDir, CARD_PROJECT, (project) => {
				const workspace = angularWorkspace(0);

				workspace.templateContexts(`${project}/card.ts`, SIGNAL_CARD);
				workspace.templateContexts(`${project}/card.ts`, CARD);

				return typesOnDisk(workspace, `${project}/card.html`, "title");
			});

			expect(types).toStrictEqual(["() => string"]);
		});

		it("drops an unsaved text once its file changes on disk", () => {
			expect.assertions(1);

			const types = withTemporaryDirectory(fixturesDir, CARD_PROJECT, (project) => {
				const workspace = angularWorkspace(0);

				workspace.templateContexts(`${project}/card.ts`, SIGNAL_CARD);
				writeFileLater(`${project}/card.ts`, CARD.replace("string", "number").replace('""', "0"));

				return typesOnDisk(workspace, `${project}/card.html`, "title");
			});

			expect(types).toStrictEqual(["() => number"]);
		});
	});

	describe("changes on disk", () => {
		it("sees a component saved since the project was compiled", () => {
			expect.assertions(2);

			withTemporaryDirectory(fixturesDir, CARD_PROJECT, (project) => {
				const workspace = angularWorkspace(0);

				expect(typesOnDisk(workspace, `${project}/card.html`, "title")).toStrictEqual(["() => string"]);

				writeFileLater(`${project}/card.ts`, SIGNAL_CARD);

				expect(typesOnDisk(workspace, `${project}/card.html`, "title")).toStrictEqual([
					"WritableSignal<string>"
				]);
			});
		});

		it("sees a file the component imports saved since", () => {
			expect.assertions(1);

			const types = withTemporaryDirectory(fixturesDir, CARD_PROJECT, (project) => {
				const workspace = angularWorkspace(0);

				typesOnDisk(workspace, `${project}/card.html`, "name");
				writeFileLater(`${project}/model.ts`, MODEL.replace('"model"', "1"));

				return typesOnDisk(workspace, `${project}/card.html`, "name");
			});

			expect(types).toStrictEqual(["1"]);
		});

		it("finds a component created since the project was compiled", () => {
			expect.assertions(1);

			const types = withTemporaryDirectory(fixturesDir, CARD_PROJECT, (project) => {
				const workspace = angularWorkspace(0);

				typesOnDisk(workspace, `${project}/card.html`, "title");
				writeFileSync(`${project}/panel.html`, "{{ title() }}");
				writeFileSync(`${project}/panel.ts`, CARD.replace("card.html", "panel.html"));

				return typesOnDisk(workspace, `${project}/panel.html`, "title");
			});

			expect(types).toStrictEqual(["() => string"]);
		});

		it("keeps a file read from disk for the disk check interval", () => {
			expect.assertions(1);

			const types = withTemporaryDirectory(fixturesDir, CARD_PROJECT, (project) => {
				const workspace = angularWorkspace(60_000);

				typesOnDisk(workspace, `${project}/card.html`, "title");
				writeFileLater(`${project}/card.ts`, SIGNAL_CARD);

				return typesOnDisk(workspace, `${project}/card.html`, "title");
			});

			expect(types).toStrictEqual(["() => string"]);
		});
	});

	describe("program builds", () => {
		it("builds a program only for a lint that changes what its project reads", () => {
			expect.assertions(1);

			const builds = withTemporaryDirectory(fixturesDir, CARD_PROJECT, (project) =>
				programBuilds(angularWorkspace(0), (lint, lintSaved) => {
					lintSaved(`${project}/card.html`);
					lintSaved(`${project}/card.html`);
					lintSaved(`${project}/card.ts`);

					lint(`${project}/card.html`, "{{ model.name }}");
					lint(`${project}/card.html`, "{{ model.name }}");
					lintSaved(`${project}/card.html`);

					writeFileLater(`${project}/model.ts`, MODEL.replace('"model"', "1"));
					lintSaved(`${project}/card.html`);

					writeFileSync(`${project}/panel.html`, "{{ title() }}");
					writeFileSync(`${project}/panel.ts`, CARD.replace("card.html", "panel.html"));
					lintSaved(`${project}/panel.html`);
					lintSaved(`${project}/card.html`);
				})
			);

			expect(builds).toStrictEqual([1, 1, 1, 2, 2, 3, 4, 5, 5]);
		});
	});

	describe("a released project", () => {
		it.each<[string, (workspace: AngularWorkspace) => void]>([
			["its dependencies are kept", () => undefined],
			[
				"the unused dependencies are forgotten",
				(workspace) => {
					workspace.forgetUnusedDependencies();
				}
			]
		])("is compiled again, with the same types, when %s", (_name, afterRelease) => {
			expect.assertions(2);

			const workspace = angularWorkspace(0);
			const card = `${workspaceFixture}/app/card.html`;
			const before = typesOnDisk(workspace, card, "title");
			const builds = programBuilds(workspace, (_lint, lintSaved) => {
				lintSaved(card);
				workspace.releaseProject(`${workspaceFixture}/tsconfig.app.json`);
				afterRelease(workspace);
				lintSaved(card);
			});

			expect(builds).toStrictEqual([1, 2]);
			expect(typesOnDisk(workspace, card, "title")).toStrictEqual(before);
		});
	});

	describe("reset", () => {
		it("compiles the project again from the files on disk, without the unsaved text linted before", () => {
			expect.assertions(1);

			const types = withTemporaryDirectory(fixturesDir, CARD_PROJECT, (project) => {
				const workspace = angularWorkspace(0);
				workspace.templateContexts(`${project}/card.ts`, SIGNAL_CARD);
				const unsaved = typesOnDisk(workspace, `${project}/card.html`, "title");

				workspace.reset();

				return [unsaved, typesOnDisk(workspace, `${project}/card.html`, "title")];
			});

			expect(types).toStrictEqual([["WritableSignal<string>"], ["() => string"]]);
		});
	});
});
