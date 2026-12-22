import type ts from "typescript";

import { angularCompiler } from "../compiler/angular-compiler";

/** The functions a compiled Angular library defines a pipe with: its partial and its full compilation. */
const PIPE_DEFINERS = new Set(["ɵɵdefinePipe", "ɵɵngDeclarePipe"]);

/**
 * The purity of each pipe class that the compiled JavaScript `text` defines,
 * by class name: what its `ɵɵngDeclarePipe` or `ɵɵdefinePipe` call says. A
 * class defined with a purity that cannot be read is left out.
 */
export function declaredPipePurities(text: string): Map<string, boolean> {
	const { ts } = angularCompiler();
	const purities = new Map<string, boolean>();
	const sourceFile = ts.createSourceFile("pipes.js", text, ts.ScriptTarget.Latest, false, ts.ScriptKind.JS);

	const visit = (node: ts.Node): void => {
		ts.forEachChild(node, visit);

		if (!ts.isCallExpression(node) || !PIPE_DEFINERS.has(calleeName(node) ?? "")) {
			return;
		}

		const [definition] = node.arguments;
		if (definition === undefined || !ts.isObjectLiteralExpression(definition)) {
			return;
		}

		const type = propertyValue(definition, "type");
		const pure = purityOf(propertyValue(definition, "pure"));

		if (type !== undefined && ts.isIdentifier(type) && pure !== null) {
			purities.set(type.text, pure);
		}
	};

	visit(sourceFile);

	return purities;
}

/** The name a call calls, behind any namespace: `ɵɵdefinePipe` for `i0.ɵɵdefinePipe(…)`. */
function calleeName(call: ts.CallExpression): string | undefined {
	const { ts } = angularCompiler();

	if (ts.isIdentifier(call.expression)) {
		return call.expression.text;
	}

	if (ts.isPropertyAccessExpression(call.expression)) {
		return call.expression.name.text;
	}

	return undefined;
}

/** The value of the property `name` of the object literal, or `undefined` when it does not write one. */
function propertyValue(object: ts.ObjectLiteralExpression, name: string): ts.Expression | undefined {
	const { ts } = angularCompiler();

	for (const property of object.properties) {
		if (ts.isPropertyAssignment(property) && ts.isIdentifier(property.name) && property.name.text === name) {
			return property.initializer;
		}
	}

	return undefined;
}

/**
 * Whether the `pure` property of a pipe definition makes the pipe pure: a
 * definition without one is pure. `null` for a value that is not a boolean
 * literal, or its minified form `!0` or `!1`.
 */
function purityOf(pure: ts.Expression | undefined): boolean | null {
	const { ts } = angularCompiler();

	if (pure === undefined || pure.kind === ts.SyntaxKind.TrueKeyword) {
		return true;
	}

	if (pure.kind === ts.SyntaxKind.FalseKeyword) {
		return false;
	}

	if (
		ts.isPrefixUnaryExpression(pure) &&
		pure.operator === ts.SyntaxKind.ExclamationToken &&
		ts.isNumericLiteral(pure.operand)
	) {
		return pure.operand.text === "0";
	}

	return null;
}
