import { describe, expect, it } from "vitest";

import { arrowFunctionExpression } from "./arrow-function-expression";
import { blockStatement } from "./block-statement";
import { callExpression } from "./call-expression";
import { expressionStatement } from "./expression-statement";
import { identifier } from "./identifier";
import { withParents } from "./with-parents";

describe(withParents, () => {
	it("links each node to the node that holds it, through arrays", () => {
		expect.assertions(4);

		const callee = identifier("run");
		const call = callExpression(callee);
		const statement = expressionStatement(call);
		const body = blockStatement([statement]);
		const root = withParents(arrowFunctionExpression(body));

		expect(body.parent).toBe(root);
		expect(statement.parent).toBe(body);
		expect(call.parent).toBe(statement);
		expect(callee.parent).toBe(call);
	});

	it("gives a root without a parent a null parent", () => {
		expect.assertions(1);

		expect(withParents(identifier("value")).parent).toBeNull();
	});

	it("keeps the parent of a root that has one", () => {
		expect.assertions(1);

		const holder = callExpression(identifier("run"));
		const root = Object.assign(identifier("value"), { parent: holder });

		expect(withParents(root).parent).toBe(holder);
	});
});
