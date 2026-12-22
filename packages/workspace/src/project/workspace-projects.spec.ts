import ts from "typescript";
import { describe, expect, it } from "vitest";

import { workspaceFiles } from "../files/workspace-files";
import { workspaceFixture } from "../testing/workspace-fixture";
import { typescriptCompiler } from "../typescript/typescript-compiler";
import { workspaceProjects } from "./workspace-projects";

const compiler = typescriptCompiler(() => ts);

describe(workspaceProjects, () => {
	it("gives the same project each time a tsconfig file is asked for", () => {
		expect.assertions(1);

		const projects = workspaceProjects(compiler, workspaceFiles(0));

		expect(projects(`${workspaceFixture}/tsconfig.app.json`)).toBe(
			projects(`${workspaceFixture}/tsconfig.app.json`)
		);
	});

	it("gives each tsconfig file its own project", () => {
		expect.assertions(1);

		const projects = workspaceProjects(compiler, workspaceFiles(0));

		expect(projects(`${workspaceFixture}/tsconfig.app.json`)).not.toBe(
			projects(`${workspaceFixture}/tsconfig.spec.json`)
		);
	});

	it("gives the project of the tsconfig file", () => {
		expect.assertions(1);

		const projects = workspaceProjects(compiler, workspaceFiles(0));

		expect(projects(`${workspaceFixture}/tsconfig.json`).program()).toBeNull();
	});
});
