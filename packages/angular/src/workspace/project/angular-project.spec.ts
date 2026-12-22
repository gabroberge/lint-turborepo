import { withTemporaryDirectory, writeFileLater } from "@gabroberge/oxlint-testing";
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { workspaceFiles } from "../files/workspace-files";
import { fixturesDir } from "../testing/fixtures-dir";
import { workspaceFixture } from "../testing/workspace-fixture";
import type { AngularProject } from "./angular-project";
import { angularProject } from "./angular-project";

const BASE = JSON.stringify({
	compilerOptions: { module: "ESNext", moduleResolution: "bundler", noEmit: true, skipLibCheck: true, types: [] }
});
const STRICT_BASE = BASE.replace('"types"', '"strict":true,"types"');
const FILES = {
	"card.ts": "export const card = 1;",
	"tsconfig.base.json": BASE,
	"tsconfig.json": '{ "extends": "./tsconfig.base.json", "include": ["*.ts"] }'
};

/** Whether the program of the project compiles in strict mode. */
function isStrict(project: AngularProject): boolean | undefined {
	return project.program()?.getTsProgram().getCompilerOptions().strict;
}

describe(angularProject, { timeout: 60_000 }, () => {
	it("compiles the files of the tsconfig file", () => {
		expect.assertions(1);

		const program = angularProject(`${workspaceFixture}/tsconfig.app.json`, workspaceFiles(0)).program();

		expect(program?.getTsProgram().getSourceFile(`${workspaceFixture}/app/card.ts`)).toBeDefined();
	});

	it("gives the same program while neither its files nor its configuration change", () => {
		expect.assertions(1);

		const project = angularProject(`${workspaceFixture}/tsconfig.spec.json`, workspaceFiles(0));

		expect(project.program()).toBe(project.program());
	});

	it("adds a file created since to the next program once its roots are reloaded", () => {
		expect.assertions(2);

		withTemporaryDirectory(fixturesDir, FILES, (directory) => {
			const project = angularProject(`${directory}/tsconfig.json`, workspaceFiles(0));
			project.program();
			writeFileSync(`${directory}/panel.ts`, "export const panel = 1;");

			expect(project.reloadRoots()).toBe(true);
			expect(project.program()?.getTsProgram().getSourceFile(`${directory}/panel.ts`)).toBeDefined();
		});
	});

	describe("when its configuration changes", () => {
		it("compiles with the options the tsconfig file has now", () => {
			expect.assertions(1);

			const strict = withTemporaryDirectory(fixturesDir, FILES, (directory) => {
				const project = angularProject(`${directory}/tsconfig.json`, workspaceFiles(0));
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

			const strict = withTemporaryDirectory(fixturesDir, FILES, (directory) => {
				const project = angularProject(`${directory}/tsconfig.json`, workspaceFiles(0));
				const before = isStrict(project);
				writeFileLater(`${directory}/tsconfig.base.json`, STRICT_BASE);

				return [before, isStrict(project)];
			});

			expect(strict).toStrictEqual([undefined, true]);
		});

		it("keeps the configuration for the disk check interval", () => {
			expect.assertions(1);

			const strict = withTemporaryDirectory(fixturesDir, FILES, (directory) => {
				const project = angularProject(`${directory}/tsconfig.json`, workspaceFiles(60_000));
				isStrict(project);
				writeFileLater(`${directory}/tsconfig.base.json`, STRICT_BASE);

				return isStrict(project);
			});

			expect(strict).toBeUndefined();
		});
	});

	describe("when its tsconfig file cannot be used", () => {
		it("throws from the program, naming the tsconfig file", () => {
			expect.assertions(1);

			const compile = (): unknown =>
				withTemporaryDirectory(fixturesDir, { ...FILES, "tsconfig.json": "{ " }, (directory) =>
					angularProject(`${directory}/tsconfig.json`, workspaceFiles(0)).program()
				);

			expect(compile).toThrow(/^The Angular project of .*\/tsconfig\.json cannot be read: /u);
		});

		it("throws once the tsconfig file is broken, until it is fixed", () => {
			expect.assertions(3);

			withTemporaryDirectory(fixturesDir, FILES, (directory) => {
				const project = angularProject(`${directory}/tsconfig.json`, workspaceFiles(0));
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
