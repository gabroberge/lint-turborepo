import { lines, withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { classDeclarations } from "@gabroberge/typescript-ast";
import { dependencySourceFiles, projectHost, workspaceFiles } from "@gabroberge/typescript-workspace";
import { describe, expect, it } from "vitest";

import { angularCompiler } from "./compiler/angular-compiler";
import { projectConfiguration } from "./compiler/project-configuration";
import { templateContext } from "./compiler/template-context";
import { typeCheckedProgram } from "./compiler/type-checked-program";
import { isAsyncPipe } from "./is-async-pipe";
import { templatePipes } from "./template-pipes";
import { fixturesDir } from "./testing/fixtures-dir";
import { projectFiles } from "./testing/project-files";

/** Whether each pipe that the `Panel` component applies in `template` is Angular's `AsyncPipe`, in collecting order. */
function asyncPipes(imports: string, template: string): boolean[] {
	return withTemporaryDirectory(fixturesDir, projectFiles({ "panel.ts": panel(imports, template) }), (directory) => {
		const configuration = projectConfiguration(`${directory}/tsconfig.json`);
		const host = projectHost(
			angularCompiler().ts,
			configuration.options,
			workspaceFiles(0),
			dependencySourceFiles()
		);
		const program = typeCheckedProgram(configuration, host.compilerHost, undefined);
		const sourceFile = program.compiler.getCurrentProgram().getSourceFile(`${directory}/panel.ts`);
		if (sourceFile === undefined) {
			throw new Error("panel.ts is missing from the program");
		}

		const component = classDeclarations(angularCompiler().ts, sourceFile).find(
			(declaration) => declaration.name?.text === "Panel"
		);
		if (component === undefined) {
			throw new Error("Panel is missing from panel.ts");
		}

		const nodes = program.compiler.getTemplateTypeChecker().getTemplate(component) ?? [];
		const context = templateContext(program, component, nodes);

		return templatePipes(nodes).map((pipe) => isAsyncPipe(context, pipe));
	});
}

/**
 * A `Panel` component that applies in `template` the pipes it imports: the
 * pipes of `@angular/common` as `common.AsyncPipe`, and those of the
 * application, of which `LocalAsyncPipe` is named `async` and `AsyncPipe`
 * is named `latest`.
 */
function panel(imports: string, template: string): string {
	return lines(
		'import * as common from "@angular/common";',
		'import { Component, Pipe } from "@angular/core";',
		'import { of } from "rxjs";',
		'@Pipe({ name: "async", pure: false })',
		"export class LocalAsyncPipe {",
		"	transform(value: unknown): string {",
		"		return String(value);",
		"	}",
		"}",
		'@Pipe({ name: "latest", pure: false })',
		"export class AsyncPipe {",
		"	transform(value: unknown): string {",
		"		return String(value);",
		"	}",
		"}",
		`@Component({ imports: [${imports}], selector: "app-panel", template: \`${template}\` })`,
		"export class Panel {",
		'	readonly title = "Panel";',
		"	readonly total$ = of(1);",
		"}"
	);
}

describe(isAsyncPipe, { timeout: 60_000 }, () => {
	it("tells the AsyncPipe of @angular/common", () => {
		expect.assertions(1);

		expect(asyncPipes("common.AsyncPipe", "{{ total$ | async }}")).toStrictEqual([true]);
	});

	it("tells the AsyncPipe that CommonModule exports", () => {
		expect.assertions(1);

		expect(asyncPipes("common.CommonModule", "{{ total$ | async }}")).toStrictEqual([true]);
	});

	it.each([
		["a pipe of the application named async", "LocalAsyncPipe", "{{ total$ | async }}"],
		["a pipe of the application whose class is named AsyncPipe", "AsyncPipe", "{{ total$ | latest }}"],
		["another pipe of @angular/common", "common.UpperCasePipe", "{{ title | uppercase }}"],
		["a name Angular resolves to no pipe", "", "{{ total$ | async }}"]
	])("does not tell %s", (_name, imports, template) => {
		expect.assertions(1);

		expect(asyncPipes(imports, template)).toStrictEqual([false]);
	});
});
