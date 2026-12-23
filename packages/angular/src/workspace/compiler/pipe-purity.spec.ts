import type { BindingPipe } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";
import { lines, withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { classDeclarations } from "@gabroberge/typescript-ast";
import { dependencySourceFiles, projectHost, workspaceFiles } from "@gabroberge/typescript-workspace";
import type ts from "typescript";
import { describe, expect, it } from "vitest";

import { fixturesDir } from "../testing/fixtures-dir";
import { projectFiles } from "../testing/project-files";
import { angularCompiler } from "./angular-compiler";
import { pipePurity } from "./pipe-purity";
import { projectConfiguration } from "./project-configuration";
import { typeCheckedProgram } from "./type-checked-program";

class Pipes extends CombinedRecursiveAstVisitor {
	public readonly pipes: BindingPipe[] = [];

	public override visitPipe(ast: BindingPipe, context: unknown): void {
		this.pipes.push(ast);
		super.visitPipe(ast, context);
	}
}

/** Fails the setup of a test that lacks `name`. */
function missing(name: string): never {
	throw new Error(`${name} is missing from the program`);
}

/** A component that applies pipes of the application and of `@angular/common` in `template`. */
function panel(template: string): string {
	return lines(
		'import { AsyncPipe, UpperCasePipe } from "@angular/common";',
		'import { Component, Pipe } from "@angular/core";',
		'import { of } from "rxjs";',
		'@Pipe({ name: "label" })',
		"export class LabelPipe {",
		"	transform(value: unknown): string {",
		"		return String(value);",
		"	}",
		"}",
		'@Pipe({ name: "poll", pure: false })',
		"export class PollPipe {",
		"	transform(value: unknown): string {",
		"		return String(value);",
		"	}",
		"}",
		`@Component({ imports: [AsyncPipe, LabelPipe, PollPipe, UpperCasePipe], selector: "app-panel", template: \`${template}\` })`,
		"export class Panel {",
		'	readonly title = "Panel";',
		"	readonly total$ = of(1);",
		"}"
	);
}

/** The declaration of the `Panel` component in its source file. Throws without one. */
function panelClass(sourceFile: ts.SourceFile | undefined): ts.ClassDeclaration {
	const component = classDeclarations(angularCompiler().ts, sourceFile ?? missing("panel.ts")).find(
		(declaration) => declaration.name?.text === "Panel"
	);

	return component ?? missing("Panel");
}

/** The purity of each pipe that the `Panel` component applies in `template`, in visiting order. */
function purities(template: string): (boolean | null)[] {
	return withTemporaryDirectory(fixturesDir, projectFiles({ "panel.ts": panel(template) }), (directory) => {
		const configuration = projectConfiguration(`${directory}/tsconfig.json`);
		const host = projectHost(
			angularCompiler().ts,
			configuration.options,
			workspaceFiles(0),
			dependencySourceFiles()
		);
		const program = typeCheckedProgram(configuration, host.compilerHost, undefined);
		const component = panelClass(program.compiler.getCurrentProgram().getSourceFile(`${directory}/panel.ts`));
		const visitor = new Pipes();

		for (const node of program.compiler.getTemplateTypeChecker().getTemplate(component) ?? []) {
			visitor.visit(node);
		}

		return visitor.pipes.map((pipe) => pipePurity(program, component, pipe));
	});
}

describe(pipePurity, { timeout: 60_000 }, () => {
	it.each([
		["a pipe of the program that does not set pure", "{{ title | label }}", true],
		["a pipe of the program that sets pure to false", "{{ title | poll }}", false],
		["a pure pipe of a declaration file", "{{ title | uppercase }}", true],
		["an impure pipe of a declaration file", "{{ total$ | async }}", false]
	])("reads the purity of %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(purities(template)).toStrictEqual([expected]);
	});

	it("gives nothing for a name Angular resolves to no pipe", () => {
		expect.assertions(1);

		expect(purities("{{ title | missing }}")).toStrictEqual([null]);
	});
});
