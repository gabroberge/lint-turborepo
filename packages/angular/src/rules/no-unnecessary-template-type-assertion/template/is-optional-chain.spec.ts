import type { AST } from "@angular/compiler";
import { Lexer, ParseLocation, Parser, ParseSourceFile, ParseSourceSpan } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { isOptionalChain } from "./is-optional-chain";

/** The expression `source` as Angular parses a binding. */
function expressionOf(source: string): AST {
	const start = new ParseLocation(new ParseSourceFile(source, "component.ts"), 0, 0, 0);

	return new Parser(new Lexer()).parseBinding(source, new ParseSourceSpan(start, start), 0).ast;
}

describe(isOptionalChain, () => {
	it.each([
		["a safe property read", "user?.name"],
		["a safe keyed read", "users?.[0]"],
		["a safe call", "format?.()"],
		["a property read through a safe access", "user?.address.city"],
		["a call through a safe access", "user?.address.format()"],
		["a keyed read through a safe access", "user?.names[0]"],
		["an asserted safe access", "user?.name!"]
	])("tells %s", (_name, source) => {
		expect.assertions(1);

		expect(isOptionalChain(expressionOf(source))).toBe(true);
	});

	it.each([
		["a property read", "user.name"],
		["a call", "format()"],
		["a keyed read", "users[0]"],
		["an asserted read", "user!.name"]
	])("does not tell %s", (_name, source) => {
		expect.assertions(1);

		expect(isOptionalChain(expressionOf(source))).toBe(false);
	});
});
