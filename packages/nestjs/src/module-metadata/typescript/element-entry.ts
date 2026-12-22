import { unwrapExpression } from "@gabroberge/typescript-ast";
import type { Expression, Symbol as TsSymbol } from "typescript";

import type { TokenIdentity } from "../model/token-identity";
import { boundValue } from "./bound-value";
import { callElement } from "./call-element";
import { expressionToken } from "./expression-token";
import { literalProvider } from "./literal-provider";
import type { ProgramReader } from "./program-reader";
import type { ReadEntry, SourcedEntry } from "./sourced-entry";

/**
 * One element of `providers`, `imports`, `controllers` or `exports` in a
 * TypeScript program, the counterpart of `moduleEntryOf`. A name is read as
 * what it is bound to in any file: a class or a token is a reference, a
 * constant holding a provider object or a dynamic module call is that
 * provider or that call. Anything whose nature cannot be told is unknown: a
 * value of a package that is neither a class, a string nor a symbol, a
 * constant holding anything else.
 */
export function elementEntry(reader: ProgramReader, element: Expression): SourcedEntry {
	const node = unwrapExpression(reader.ts, element);
	const sourceFile = node.getSourceFile();

	return { ...readEntry(reader, node), file: sourceFile.fileName, start: node.getStart(sourceFile) };
}

function isExternalToken(reader: ProgramReader, symbol: TsSymbol): boolean {
	const { checker, ts } = reader;
	if ((symbol.flags & ts.SymbolFlags.Class) !== 0) {
		return true;
	}

	const tokenTypes = ts.TypeFlags.StringLike | ts.TypeFlags.ESSymbolLike;

	return (checker.getTypeOfSymbol(symbol).flags & tokenTypes) !== 0;
}

function readEntry(reader: ProgramReader, node: Expression): ReadEntry {
	const { ts } = reader;
	const written = writtenEntry(reader, node);
	if (written !== null) {
		return written;
	}

	if (!ts.isIdentifier(node) && !ts.isPropertyAccessExpression(node)) {
		return reference(expressionToken(reader, node));
	}

	const bound = boundValue(reader, node);
	if (bound.kind === "external" && !isExternalToken(reader, bound.symbol)) {
		return { kind: "unknown" };
	}

	const token = expressionToken(reader, node);
	if (token.kind === "unknown" && bound.kind === "constant") {
		return writtenEntry(reader, unwrapExpression(ts, bound.initializer)) ?? { kind: "unknown" };
	}

	return reference(token);
}

function reference(token: TokenIdentity): ReadEntry {
	if (token.kind === "unknown") {
		return { kind: "unknown" };
	}

	return { kind: "reference", token };
}

function writtenEntry(reader: ProgramReader, node: Expression): ReadEntry | null {
	const { ts } = reader;
	if (ts.isObjectLiteralExpression(node)) {
		return literalProvider(reader, node);
	}

	if (ts.isCallExpression(node)) {
		return callElement(reader, node);
	}

	return null;
}
