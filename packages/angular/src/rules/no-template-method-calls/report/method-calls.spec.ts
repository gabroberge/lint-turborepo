import { describe, expect, it } from "vitest";

import { sharedWorkspace } from "../../../workspace";
import { callTexts } from "../testing/call-texts";
import { inlineContexts } from "../testing/inline-contexts";
import { templateFileDir } from "../testing/template-file-dir";
import type { MethodCall } from "./method-calls";
import { methodCalls } from "./method-calls";

/** The method calls of `template`, linted as the template file the fixture's `First` and `Second` components share. */
function sharedMethodCalls(template: string): MethodCall[] {
	return methodCalls(sharedWorkspace().templateContexts(`${templateFileDir}/shared.html`, template));
}

describe(methodCalls, { timeout: 60_000 }, () => {
	it("gives the calls that call a method, and leaves the signal reads", () => {
		expect.assertions(1);

		const { code, contexts } = inlineContexts("{{ title() }} {{ isValid() }} {{ formatTotal(order) }}");
		const calls = methodCalls(contexts).map(({ call }) => call);

		expect(callTexts(code, calls)).toStrictEqual(["isValid()", "formatTotal(order)"]);
	});

	it("tells a method call from the signal read it is called on", () => {
		expect.assertions(1);

		const { code, contexts } = inlineContexts("{{ user().greet() }}");
		const calls = methodCalls(contexts).map(({ call }) => call);

		expect(callTexts(code, calls)).toStrictEqual(["user().greet()"]);
	});

	it("gives a method call of a single component as a method everywhere", () => {
		expect.assertions(1);

		const { contexts } = inlineContexts("{{ isValid() }}");

		expect(methodCalls(contexts)).toMatchObject([{ components: ["AppComponent"], everywhere: true }]);
	});

	it("gives no call without contexts", () => {
		expect.assertions(1);

		expect(methodCalls([])).toStrictEqual([]);
	});

	describe("for components that share a template", () => {
		it("gives once a call that is a method in each of them", () => {
			expect.assertions(1);

			expect(sharedMethodCalls("{{ format() }}")).toMatchObject([
				{ components: ["First", "Second"], everywhere: true }
			]);
		});

		it("gives the components in which a call is a method, when it is not one in each", () => {
			expect.assertions(1);

			expect(sharedMethodCalls("{{ title() }}")).toMatchObject([{ components: ["Second"], everywhere: false }]);
		});

		it("leaves a call that is a method in none of them", () => {
			expect.assertions(1);

			expect(sharedMethodCalls("{{ label() }}")).toStrictEqual([]);
		});
	});
});
