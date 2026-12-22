import type { AST, BindingPipe, Call, SafeCall } from "@angular/compiler";

/** A call or a pipe expression, with the arguments it gives its callee in order: a pipe gives its value first. */
export interface Invocation {
	arguments: readonly AST[];
	node: BindingPipe | Call | SafeCall;
}

/** The invocation that a call makes. */
export function callInvocation(node: Call | SafeCall): Invocation {
	return { arguments: node.args, node };
}

/** The invocation that a pipe expression makes of its `transform`. */
export function pipeInvocation(node: BindingPipe): Invocation {
	return { arguments: [node.exp, ...node.args], node };
}
