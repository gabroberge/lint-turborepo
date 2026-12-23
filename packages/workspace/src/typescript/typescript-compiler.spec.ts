import ts from "typescript";
import { describe, expect, it } from "vitest";

import { workspaceFiles } from "../files/workspace-files";
import { dependencySourceFiles } from "../project/dependency-source-files";
import { projectHost } from "../project/project-host";
import { workspaceFixture } from "../testing/workspace-fixture";
import { typescriptCompiler } from "./typescript-compiler";

const card = `${workspaceFixture}/app/card.ts`;

describe(typescriptCompiler, () => {
	describe("typescript", () => {
		it("gives the TypeScript it was given", () => {
			expect.assertions(1);

			expect(typescriptCompiler(() => ts).typescript()).toBe(ts);
		});

		it("is not asked for before the compiler is used", () => {
			expect.assertions(1);

			let asked = 0;

			typescriptCompiler(() => {
				asked += 1;

				return ts;
			});

			expect(asked).toBe(0);
		});
	});

	describe("createProgram", () => {
		it("gives a program of the files the configuration lists", () => {
			expect.assertions(1);

			const compiler = typescriptCompiler(() => ts);
			const configuration = compiler.readConfiguration(`${workspaceFixture}/tsconfig.app.json`);
			const host = projectHost(ts, configuration.options, workspaceFiles(0), dependencySourceFiles());
			const program = compiler.createProgram(configuration, host.compilerHost, undefined);

			expect(program.getRootFileNames()).toContain(card);
		});

		it("keeps the source files of the previous program that did not change", () => {
			expect.assertions(1);

			const compiler = typescriptCompiler(() => ts);
			const configuration = compiler.readConfiguration(`${workspaceFixture}/tsconfig.app.json`);
			const host = projectHost(ts, configuration.options, workspaceFiles(0), dependencySourceFiles());
			const program = compiler.createProgram(configuration, host.compilerHost, undefined);
			const next = compiler.createProgram(configuration, host.compilerHost, program);

			expect(next.getSourceFile(card)).toBe(program.getSourceFile(card));
		});
	});
});
