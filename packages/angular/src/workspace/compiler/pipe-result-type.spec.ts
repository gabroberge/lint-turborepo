import type { BindingPipe } from "@angular/compiler";
import { CombinedRecursiveAstVisitor } from "@angular/compiler";
import type { PipeSymbol } from "@angular/compiler-cli";
import { lines, withTemporaryDirectory } from "@gabroberge/oxlint-testing";
import { classDeclarations } from "@gabroberge/typescript-ast";
import { dependencySourceFiles, projectHost, workspaceFiles } from "@gabroberge/typescript-workspace";
import { describe, expect, it } from "vitest";

import { fixturesDir } from "../testing/fixtures-dir";
import { projectFiles } from "../testing/project-files";
import { angularCompiler } from "./angular-compiler";
import { pipeResultType } from "./pipe-result-type";
import { projectConfiguration } from "./project-configuration";
import { typeCheckedProgram } from "./type-checked-program";

class Pipes extends CombinedRecursiveAstVisitor {
	public readonly pipes: BindingPipe[] = [];

	public override visitPipe(ast: BindingPipe, context: unknown): void {
		this.pipes.push(ast);
		super.visitPipe(ast, context);
	}
}

/** A component that applies pipes of the application and of `@angular/common` in `template`. */
function panel(template: string): string {
	return lines(
		'import { AsyncPipe } from "@angular/common";',
		'import { Component, Pipe } from "@angular/core";',
		'import { of } from "rxjs";',
		'@Pipe({ name: "label" })',
		"export class LabelPipe {",
		"	transform(value: unknown): string {",
		"		return String(value);",
		"	}",
		"}",
		'@Pipe({ name: "first" })',
		"export class FirstPipe {",
		"	transform<T>(values: readonly T[]): T | undefined {",
		"		return values[0];",
		"	}",
		"}",
		`@Component({ imports: [AsyncPipe, FirstPipe, LabelPipe], selector: "app-panel", template: \`${template}\` })`,
		"export class Panel {",
		"	readonly totals = [1, 2];",
		"	readonly total$ = of(1);",
		"}"
	);
}

/** The type of the value of each pipe expression of `template`, as TypeScript prints it, with the name of its pipe. */
function resultTypes(template: string): (string | null)[][] {
	return withTemporaryDirectory(fixturesDir, projectFiles({ "panel.ts": panel(template) }), (directory) => {
		const configuration = projectConfiguration(`${directory}/tsconfig.json`);
		const host = projectHost(
			angularCompiler().ts,
			configuration.options,
			workspaceFiles(0),
			dependencySourceFiles()
		);
		const ngProgram = typeCheckedProgram(configuration, host.compilerHost, undefined);
		const program = ngProgram.compiler.getCurrentProgram();
		const typeChecker = ngProgram.compiler.getTemplateTypeChecker();
		const component = program
			.getSourceFiles()
			.filter((sourceFile) => sourceFile.fileName === `${directory}/panel.ts`)
			.flatMap((sourceFile) => classDeclarations(angularCompiler().ts, sourceFile))
			.find((declaration) => declaration.name?.text === "Panel");
		if (component === undefined) {
			throw new Error("Panel is missing from the program");
		}

		const visitor = new Pipes();

		for (const node of typeChecker.getTemplate(component) ?? []) {
			visitor.visit(node);
		}

		return visitor.pipes.map((pipe) => {
			const symbol = typeChecker.getSymbolOfNode(pipe, component);
			if (symbol?.kind !== angularCompiler().ngc.SymbolKind.Pipe) {
				return [pipe.name, null];
			}

			const type = pipeResultType(program, symbol);
			if (type === null) {
				return [pipe.name, null];
			}

			return [pipe.name, program.getTypeChecker().typeToString(type)];
		});
	});
}

describe(pipeResultType, { timeout: 60_000 }, () => {
	it("gives what the `transform` of a pipe returns", () => {
		expect.assertions(1);

		expect(resultTypes("{{ totals | label }}")).toStrictEqual([["label", "string"]]);
	});

	it("resolves a generic pipe for its argument", () => {
		expect.assertions(1);

		expect(resultTypes("{{ totals | first }}")).toStrictEqual([["first", "number | undefined"]]);
	});

	it("resolves the overload of a pipe of a dependency", () => {
		expect.assertions(1);

		expect(resultTypes("{{ total$ | async }}")).toStrictEqual([["async", "number | null"]]);
	});

	it("gives the type of each pipe of a chain", () => {
		expect.assertions(1);

		expect(resultTypes("{{ totals | first | label }}")).toStrictEqual([
			["label", "string"],
			["first", "number | undefined"]
		]);
	});

	it("gives null when the program does not hold the code of the template", () => {
		expect.assertions(1);

		const symbol = { tcbLocation: { isShimFile: true, positionInFile: 0, tcbPath: "/missing.ngtypecheck.ts" } };
		const { ts } = angularCompiler();
		const program = ts.createProgram([], {});

		expect(pipeResultType(program, symbol as PipeSymbol)).toBeNull();
	});
});
