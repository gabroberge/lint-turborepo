import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import type { ProjectWorkspace } from "./project-workspace";
import { projectWorkspace } from "./project-workspace";
import { workspaceFixture } from "./testing/workspace-fixture";
import { typescriptCompiler } from "./typescript/typescript-compiler";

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
});
