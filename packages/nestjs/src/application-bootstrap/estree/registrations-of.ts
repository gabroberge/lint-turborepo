import type { FunctionNode } from "@gabroberge/oxlint-estree";
import { callOfArgument, constantString } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { Registration } from "../model/value-trace";
import { calleeIdentityOf } from "./callee-identity-of";
import { relativeReach } from "./relative-reach";
import { variableReads } from "./variable-reads";

/**
 * The calls that receive the function `fn` as an argument: where it is
 * written in place, or wherever the name of its declaration, or of the
 * `const` it initializes, is read. Each comes with its reach relative to
 * `anchor`; a call inside another function has none and is left out.
 *
 * Resolves names in scope: call it while visiting.
 */
export function registrationsOf(sourceCode: SourceCode, anchor: ESTree.Node, fn: FunctionNode): Registration[] {
	return mentions(sourceCode, fn).flatMap((mention) => registration(sourceCode, anchor, mention));
}

function argumentString(sourceCode: SourceCode, argument: ESTree.Argument): string | null {
	if (argument.type === "SpreadElement") {
		return null;
	}

	return constantString(sourceCode, argument);
}

/** The node that binds a name to the function: itself as a declaration, or the declarator it initializes. */
function binderOf(fn: FunctionNode): ESTree.Node | null {
	if (fn.type === "FunctionDeclaration") {
		return fn;
	}

	const { parent } = fn;
	if (parent.type === "VariableDeclarator" && parent.init === fn && parent.id.type === "Identifier") {
		return parent;
	}

	return null;
}

function mentions(sourceCode: SourceCode, fn: FunctionNode): ESTree.Node[] {
	const binder = binderOf(fn);
	if (binder === null) {
		return [fn];
	}

	return sourceCode
		.getDeclaredVariables(binder)
		.filter((variable) => variable.defs.every((definition) => definition.type !== "Parameter"))
		.flatMap(variableReads);
}

function registration(sourceCode: SourceCode, anchor: ESTree.Node, mention: ESTree.Node): Registration[] {
	const call = callOfArgument(mention);
	if (call === null) {
		return [];
	}

	const position = relativeReach(anchor, call);
	if (position.kind === "closure") {
		return [];
	}

	return [
		{
			arguments: call.arguments.map((argument) => argumentString(sourceCode, argument)),
			callee: calleeIdentityOf(sourceCode, call.callee),
			reach: position.reach
		}
	];
}
