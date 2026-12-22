import type { ExpressionSymbol, PipeSymbol } from "@angular/compiler-cli";
import { innermostAt } from "@gabroberge/typescript-ast";
import type ts from "typescript";

import { angularCompiler } from "./angular-compiler";

/** What the code that Angular type-checks a call or a pipe expression with resolves it to. */
export interface CallSignatures {
	/** The call signatures of the callee: several for an overloaded method or pipe. */
	declared: readonly ts.Signature[];
	/** The one the call resolves to, which is the first of those that fit when an argument is `any`. */
	resolved: ts.Signature;
}

/**
 * The signatures of the call that the symbol of a call or of a pipe stands
 * for in the code Angular type-checks the template with. `null` when the
 * program does not hold that code, or when the callee has no call signature,
 * as when it is `any`.
 */
export function callSignatures(program: ts.Program, symbol: ExpressionSymbol | PipeSymbol): CallSignatures | null {
	const file = program.getSourceFile(symbol.tcbLocation.tcbPath);
	if (file === undefined) {
		return null;
	}

	const call = callNamedAt(file, symbol.tcbLocation.positionInFile);
	if (call === null) {
		return null;
	}

	const checker = program.getTypeChecker();
	const resolved = checker.getResolvedSignature(call);
	const declared = checker.getNonNullableType(checker.getTypeAtLocation(call.expression)).getCallSignatures();
	if (resolved === undefined || declared.length === 0) {
		return null;
	}

	return { declared, resolved };
}

/** The innermost call of `node` whose callee covers `position`, or `null` when none does. */
function callNamedAt(node: ts.Node, position: number): ts.CallExpression | null {
	const { ts } = angularCompiler();

	return innermostAt(node, position, (candidate) => {
		if (
			ts.isCallExpression(candidate) &&
			candidate.expression.pos <= position &&
			position < candidate.expression.end
		) {
			return candidate;
		}

		return null;
	});
}
