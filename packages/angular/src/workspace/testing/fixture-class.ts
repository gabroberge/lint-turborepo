import { classDeclarations } from "@gabroberge/typescript-ast";
import type ts from "typescript";

import { typescript } from "../typescript";
import { fixtureProgram } from "./fixture-program";
import { workspaceFixture } from "./workspace-fixture";

/** The declaration of the class `name` in a file of the workspace fixture's `app` directory. Throws without one. */
export function fixtureClass(file: string, name: string): ts.ClassDeclaration {
	const sourceFile = fixtureProgram().getTsProgram().getSourceFile(`${workspaceFixture}/app/${file}`);
	if (sourceFile === undefined) {
		throw new Error(`${file} is not in the fixture program`);
	}

	const declaration = classDeclarations(typescript(), sourceFile).find((candidate) => candidate.name?.text === name);
	if (declaration === undefined) {
		throw new Error(`${file} does not declare ${name}`);
	}

	return declaration;
}
