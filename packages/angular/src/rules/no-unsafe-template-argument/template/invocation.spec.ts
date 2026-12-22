import type { BindingPipe, Call } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { parseExpression } from "../../../testing/parse-expression";
import { callInvocation, pipeInvocation } from "./invocation";

describe(callInvocation, () => {
	it("gives the arguments of a call", () => {
		expect.assertions(1);

		const call = parseExpression("save(a, b.c)") as Call;

		expect(callInvocation(call).arguments).toBe(call.args);
	});
});

describe(pipeInvocation, () => {
	it("gives the value of a pipe before its arguments", () => {
		expect.assertions(1);

		const pipe = parseExpression("a | money: b : c") as BindingPipe;

		expect(pipeInvocation(pipe).arguments).toStrictEqual([pipe.exp, ...pipe.args]);
	});
});
