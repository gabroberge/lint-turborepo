import { importedValue, unwrapExpression } from "@gabroberge/typescript-ast";
import type { Node, Program } from "typescript";

import type { ProgramReader } from "../module-metadata";
import { isProjectFile } from "../module-metadata";

const NEST_CORE = "@nestjs/core";
const FACTORY = "NestFactory";

const held = new WeakMap<Program, boolean>();

/**
 * Whether a file of the project starts a Nest application: it calls a
 * method of `NestFactory`, bound to its value import from `@nestjs/core`.
 * Only a project that holds an application shows which of its classes no
 * module provides; the classes of any other project, a library for one, are
 * provided by the applications of other projects.
 *
 * Read once per program: the files whose text holds `NestFactory` are
 * walked, the others are not.
 */
export function holdsApplication(reader: ProgramReader): boolean {
	const known = held.get(reader.program);
	if (known !== undefined) {
		return known;
	}

	const found = reader.program
		.getSourceFiles()
		.some(
			(sourceFile) =>
				isProjectFile(reader, sourceFile) &&
				sourceFile.text.includes(FACTORY) &&
				callsFactory(reader, sourceFile)
		);
	held.set(reader.program, found);

	return found;
}

function callsFactory(reader: ProgramReader, node: Node): boolean {
	const { checker, ts } = reader;
	if (ts.isCallExpression(node)) {
		const callee = unwrapExpression(ts, node.expression);
		if (ts.isPropertyAccessExpression(callee)) {
			const receiver = importedValue(ts, checker, unwrapExpression(ts, callee.expression));
			if (receiver?.source === NEST_CORE && receiver.name === FACTORY) {
				return true;
			}
		}
	}

	return ts.forEachChild(node, (child) => callsFactory(reader, child)) ?? false;
}
