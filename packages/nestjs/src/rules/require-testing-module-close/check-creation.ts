import type { Context, ESTree } from "@oxlint/plugins";

import type { Hook } from "./hook/enclosing-hook";
import { enclosingHook } from "./hook/enclosing-hook";
import { resourceFate } from "./use/resource-fate";

export function checkCreation(
	context: Context,
	creation: ESTree.CallExpression,
	closingNames: ReadonlySet<string>
): void {
	const fate = resourceFate(context.sourceCode, creation, closingNames);
	const hook = enclosingHook(creation);

	if (fate.closes.length === 0) {
		if (!fate.released) {
			reportNeverClosed(context, creation, fate.name, hook);
		}

		return;
	}

	if (
		fate.name !== null &&
		hook === "beforeEach" &&
		fate.closes.every((close) => enclosingHook(close) === "afterAll")
	) {
		context.report({ data: { name: fate.name }, messageId: "closedOnce", node: creation });
	}
}

function closingHook(hook: Hook | null): Hook | null {
	if (hook === "beforeEach") {
		return "afterEach";
	}

	if (hook === "beforeAll") {
		return "afterAll";
	}

	return null;
}

function reportNeverClosed(
	context: Context,
	creation: ESTree.CallExpression,
	name: string | null,
	hook: Hook | null
): void {
	if (name === null) {
		context.report({ messageId: "neverKept", node: creation });

		return;
	}

	const teardown = closingHook(hook);
	if (teardown === null) {
		context.report({ data: { name }, messageId: "neverClosedAfterUse", node: creation });

		return;
	}

	context.report({ data: { hook: teardown, name }, messageId: "neverClosed", node: creation });
}
