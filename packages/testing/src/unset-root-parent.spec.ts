import { describe, expect, it } from "vitest";

import { callExpression } from "./call-expression";
import { expressionStatement } from "./expression-statement";
import { identifier } from "./identifier";
import { unsetRootParent } from "./unset-root-parent";
import { withParents } from "./with-parents";

describe(unsetRootParent, () => {
	it("leaves the root above the node with an undefined parent", () => {
		expect.assertions(1);

		const callee = identifier("run");
		const root = withParents(expressionStatement(callExpression(callee)));
		unsetRootParent(callee);

		expect(root.parent).toBeUndefined();
	});

	it("keeps the parents below the root", () => {
		expect.assertions(2);

		const callee = identifier("run");
		const call = callExpression(callee);
		const root = withParents(expressionStatement(call));
		unsetRootParent(callee);

		expect(callee.parent).toBe(call);
		expect(call.parent).toBe(root);
	});

	it("returns the node", () => {
		expect.assertions(1);

		const root = withParents(identifier("run"));

		expect(unsetRootParent(root)).toBe(root);
	});
});
