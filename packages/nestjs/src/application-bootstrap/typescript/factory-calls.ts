import { importedValue, unwrapExpression } from "@gabroberge/typescript-ast";
import type { CallExpression, Node, Program } from "typescript";

import type { ProgramReader } from "../../module-metadata";
import { isProjectFile } from "../../module-metadata";

/** A call of a method of `NestFactory`, such as `NestFactory.create(AppModule)`. */
export interface FactoryCall {
	call: CallExpression;
	/** The method called: `create`, `createMicroservice`, `createApplicationContext`… */
	method: string;
}

const NEST_CORE = "@nestjs/core";
const FACTORY = "NestFactory";

const found = new WeakMap<Program, FactoryCall[]>();

/**
 * Every call of a method of `NestFactory` in the files of the project, in
 * the order of the files of the program: the counterpart of `factoryMethod`
 * for a whole program. `NestFactory` is bound to its value import from
 * `@nestjs/core`, aliased or read on a namespace import.
 *
 * Read once per program: the files whose text holds `NestFactory` are
 * walked, the others are not.
 */
export function factoryCalls(reader: ProgramReader): FactoryCall[] {
	const known = found.get(reader.program);
	if (known !== undefined) {
		return known;
	}

	const calls: FactoryCall[] = [];
	const sourceFiles = reader.program
		.getSourceFiles()
		.filter((sourceFile) => isProjectFile(reader, sourceFile) && sourceFile.text.includes(FACTORY));

	for (const sourceFile of sourceFiles) {
		collect(reader, sourceFile, calls);
	}

	found.set(reader.program, calls);

	return calls;
}

function calledMethod(reader: ProgramReader, call: CallExpression): string | null {
	const { checker, ts } = reader;
	const callee = unwrapExpression(ts, call.expression);
	if (!ts.isPropertyAccessExpression(callee)) {
		return null;
	}

	const receiver = importedValue(ts, checker, unwrapExpression(ts, callee.expression));
	if (receiver?.source !== NEST_CORE || receiver.name !== FACTORY) {
		return null;
	}

	return callee.name.text;
}

function collect(reader: ProgramReader, node: Node, calls: FactoryCall[]): void {
	if (reader.ts.isCallExpression(node)) {
		const method = calledMethod(reader, node);
		if (method !== null) {
			calls.push({ call: node, method });
		}
	}

	reader.ts.forEachChild(node, (child) => {
		collect(reader, child, calls);
	});
}
