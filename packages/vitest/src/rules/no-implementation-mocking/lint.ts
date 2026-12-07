import type { Context, ESTree, VisitorWithHooks } from "@oxlint/plugins";

import { testCallCallback } from "../../test-call";
import { mockedAssertionValues } from "./assertion/mocked-assertion-values";
import type { BindingKey } from "./binding/binding-key";
import { resolveBinding } from "./binding/resolve-binding";
import { applicableHookCallbacks } from "./suite/applicable-hook-callbacks";

export function lint(context: Context): VisitorWithHooks {
	function resolve(node: ESTree.Node): BindingKey | null {
		return resolveBinding(context.sourceCode, node);
	}

	return {
		CallExpression(node) {
			const callback = testCallCallback(node);
			if (callback === null) {
				return;
			}

			for (const value of mockedAssertionValues(callback, applicableHookCallbacks(node), resolve)) {
				context.report({ messageId: "mockedImplementation", node: value });
			}
		}
	};
}
