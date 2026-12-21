import type { ASTWithSource } from "@angular/compiler";
import { Lexer, ParseLocation, Parser, ParseSourceFile, ParseSourceSpan } from "@angular/compiler";

/** A binding expression, such as a host binding's, parsed as the whole of the file `url`. */
export function parseBinding(expression: string, url: string): ASTWithSource {
	const file = new ParseSourceFile(expression, url);
	const span = new ParseSourceSpan(
		new ParseLocation(file, 0, 0, 0),
		new ParseLocation(file, expression.length, 0, expression.length)
	);

	return new Parser(new Lexer()).parseBinding(expression, span, 0);
}
