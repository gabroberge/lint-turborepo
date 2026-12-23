import type { TypeScript } from "@gabroberge/typescript-ast";
import { constantString, declarationReferences } from "@gabroberge/typescript-ast";
import type { CallExpression, Identifier, Node, SignatureDeclaration } from "typescript";

import type { ProgramReader } from "../../module-metadata";
import type { Registration } from "../model/value-trace";
import { calleeIdentityOf } from "./callee-identity-of";
import { relativeReach } from "./relative-reach";

/**
 * The calls that receive the function `fn` as an argument in a TypeScript
 * tree: the counterpart of the ESTree reader of the same name, with the same
 * contract.
 */
export function registrationsOf(reader: ProgramReader, anchor: Node, fn: SignatureDeclaration): Registration[] {
	return mentions(reader, fn).flatMap((mention) => registration(reader, anchor, mention));
}

/** The name the function is bound to: its own as a declaration, or that of the `const` it initializes. */
function boundName(ts: TypeScript, fn: SignatureDeclaration): Identifier | null {
	if (ts.isFunctionDeclaration(fn)) {
		return fn.name ?? null;
	}

	const { parent } = fn;
	if (ts.isVariableDeclaration(parent) && parent.initializer === fn && ts.isIdentifier(parent.name)) {
		return parent.name;
	}

	return null;
}

function callOfArgument(ts: TypeScript, node: Node): CallExpression | null {
	const { parent } = node;
	if (!ts.isCallExpression(parent) || !parent.arguments.some((argument) => argument === node)) {
		return null;
	}

	return parent;
}

function mentions(reader: ProgramReader, fn: SignatureDeclaration): Node[] {
	const { checker, ts } = reader;
	const name = boundName(ts, fn);
	if (name === null) {
		return [fn];
	}

	return declarationReferences(ts, checker, [fn.getSourceFile()], name);
}

function registration(reader: ProgramReader, anchor: Node, mention: Node): Registration[] {
	const { checker, ts } = reader;
	const call = callOfArgument(ts, mention);
	if (call === null) {
		return [];
	}

	const position = relativeReach(ts, anchor, call);
	if (position.kind === "closure") {
		return [];
	}

	return [
		{
			arguments: call.arguments.map((argument) => constantString(ts, checker, argument)),
			callee: calleeIdentityOf(reader, call.expression),
			reach: position.reach
		}
	];
}
