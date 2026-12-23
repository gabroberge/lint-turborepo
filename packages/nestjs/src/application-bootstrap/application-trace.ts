import type { Context, ESTree } from "@oxlint/plugins";

import type { TraceEnvironment } from "./estree/traced-value";
import { tracedValue } from "./estree/traced-value";
import { importedFunctionTrace } from "./imported-function-trace";
import type { ValueTrace } from "./model/value-trace";

/**
 * What the linted file does with the application `creation` gives, each
 * reach being relative to `anchor`: the creation itself, or a later call on
 * the application, to ask what runs whenever that call does.
 *
 * The file is read alone. A function imported from another file is read
 * from the program of the project only when its handoff is followed, so
 * TypeScript stays unloaded until then.
 *
 * Resolves names in scope: call it while visiting.
 */
export function applicationTrace(
	context: Context,
	creation: ESTree.CallExpression,
	anchor: ESTree.Node = creation
): ValueTrace<ESTree.CallExpression> {
	const environment: TraceEnvironment = {
		file: context.filename,
		imported: (callee, index) => importedFunctionTrace(context, callee, index),
		sourceCode: context.sourceCode
	};

	return tracedValue(environment, anchor, [creation]);
}
