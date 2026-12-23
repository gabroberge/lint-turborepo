import { lines, withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { dependencySourceFiles, projectHost, workspaceFiles } from "@gabroberge/typescript-workspace";
import { describe, expect, it } from "vitest";

import { fixturesDir } from "../testing/fixtures-dir";
import { projectFiles } from "../testing/project-files";
import { workspaceFixture } from "../testing/workspace-fixture";
import { angularCompiler } from "./angular-compiler";
import { projectConfiguration } from "./project-configuration";
import { typeCheckedProgram } from "./type-checked-program";

const configuration = projectConfiguration(`${workspaceFixture}/tsconfig.app.json`);
const host = projectHost(angularCompiler().ts, configuration.options, workspaceFiles(0), dependencySourceFiles());
const program = typeCheckedProgram(configuration, host.compilerHost, undefined);

/** A component that imports a name nothing declares, as a file does while it is being edited. */
const BROKEN_PANEL = lines(
	'import { Component } from "@angular/core";',
	'@Component({ imports: [Missing], selector: "app-panel", template: "{{ compute() }}" })',
	"export class Panel {",
	"	compute(): number {",
	"		return 1;",
	"	}",
	"}"
);

describe(typeCheckedProgram, { timeout: 60_000 }, () => {
	it("gives a program whose template type checker answers", () => {
		expect.assertions(1);

		expect(() => program.compiler.getTemplateTypeChecker()).not.toThrow();
	});

	it("type-checks every template of the project in the program it gives", () => {
		expect.assertions(1);

		const typeCheckFile = program.compiler
			.getCurrentProgram()
			.getSourceFile(`${workspaceFixture}/app/card.ngtypecheck.ts`);

		expect(typeCheckFile?.text).toContain("title");
	});

	it("type-checks the template of a component whose decorator has an error", () => {
		expect.assertions(1);

		const typeCheckFile = withTemporaryDirectory(
			fixturesDir,
			projectFiles({ "panel.ts": BROKEN_PANEL }),
			(directory) => {
				const broken = projectConfiguration(`${directory}/tsconfig.json`);
				const brokenHost = projectHost(
					angularCompiler().ts,
					broken.options,
					workspaceFiles(0),
					dependencySourceFiles()
				);

				return typeCheckedProgram(broken, brokenHost.compilerHost, undefined)
					.compiler.getCurrentProgram()
					.getSourceFile(`${directory}/panel.ngtypecheck.ts`)?.text;
			}
		);

		expect(typeCheckFile).toContain("compute");
	});

	it("keeps the source files of the previous program that did not change", () => {
		expect.assertions(1);

		const card = `${workspaceFixture}/app/card.ts`;
		const next = typeCheckedProgram(configuration, host.compilerHost, program);

		expect(next.getTsProgram().getSourceFile(card)).toBe(program.getTsProgram().getSourceFile(card));
	});
});
