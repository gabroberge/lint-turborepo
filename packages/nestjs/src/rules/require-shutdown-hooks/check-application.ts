import type { Context, ESTree, Suggestion } from "@oxlint/plugins";

import type { ValueTrace } from "../../application-bootstrap";
import { applicationTrace, coverage } from "../../application-bootstrap";
import { shutdownEvidence } from "./evidence/shutdown-evidence";
import { hooksInsertion } from "./fix/hooks-insertion";
import { receiverName } from "./start/receiver-name";
import { startCall } from "./start/start-call";

export function checkApplication(context: Context, creation: ESTree.CallExpression): void {
	const start = startCall(applicationTrace(context, creation).calls);
	if (start === null) {
		return;
	}

	// Read again from the call that starts the application: what covers it must run whenever that call does.
	const trace = applicationTrace(context, creation, start);
	const covered = coverage(trace, shutdownEvidence);

	if (covered === "conditional") {
		context.report({ messageId: "conditional", node: start, suggest: [] });
	}

	if (covered === "never") {
		reportMissing(context, trace, start);
	}
}

function reportMissing(context: Context, trace: ValueTrace, start: ESTree.CallExpression): void {
	const functions = [...new Set(trace.handoffs.map((handoff) => `\`${handoff.name}()\``))];
	if (functions.length > 0) {
		context.report({
			data: { functions: functions.join(", ") },
			messageId: "missingAfterSetup",
			node: start,
			suggest: []
		});

		return;
	}

	const name = receiverName(start);
	if (name === null) {
		context.report({ messageId: "missingOnExpression", node: start, suggest: [] });

		return;
	}

	context.report({ data: { name }, messageId: "missing", node: start, suggest: suggestions(context, start, name) });
}

function suggestions(context: Context, start: ESTree.CallExpression, name: string): Suggestion[] {
	const insertion = hooksInsertion(context.sourceCode, start, name);
	if (insertion === null) {
		return [];
	}

	return [
		{
			data: { name },
			fix: (fixer) => fixer.insertTextBeforeRange([insertion.position, insertion.position], insertion.text),
			messageId: "enableHooks"
		}
	];
}
