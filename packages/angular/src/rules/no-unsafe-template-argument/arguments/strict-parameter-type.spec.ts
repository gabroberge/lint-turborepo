import { describe, expect, it } from "vitest";

import { templateInvocations } from "../template/template-invocations";
import { inlineContext } from "../testing/inline-context";
import { strictParameterType } from "./strict-parameter-type";

/** The type of the parameter that `strictParameterType` gives for the argument `index` of the first call of the template, as TypeScript prints it. */
function parameterOf(template: string, index: number): string | null {
	const { context } = inlineContext(template);
	const [invocation] = templateInvocations(context.nodes);
	if (invocation === undefined) {
		throw new Error(`${template} has no call`);
	}

	const signatures = context.callSignaturesOf(invocation.node);
	if (signatures === null) {
		throw new Error(`${template} has no call that Angular resolves`);
	}

	const type = strictParameterType(context, signatures, index);
	if (type === null) {
		return null;
	}

	return context.checker.typeToString(type);
}

describe(strictParameterType, { timeout: 60_000 }, () => {
	it.each([
		["a parameter of a method", "{{ select(payload) }}", 0, "number"],
		["a parameter that a rest receives", "{{ each(1, payload) }}", 1, "number"],
		["a parameter of an overloaded method that every overload types", "{{ over(payload) }}", 0, "number"]
	])("gives %s", (_name, template, index, expected) => {
		expect.assertions(1);

		expect(parameterOf(template, index)).toBe(expected);
	});

	it.each([
		["a parameter typed unknown", "{{ log(payload) }}", 0],
		["a parameter typed any", "{{ anything(payload) }}", 0],
		["an argument that no parameter receives", "{{ select(1, payload) }}", 1],
		["a parameter of a generic that the argument types", "{{ generic(payload, id) }}", 0],
		["a parameter that an overload leaves loose", "{{ loose(payload) }}", 0]
	])("gives nothing for %s", (_name, template, index) => {
		expect.assertions(1);

		expect(parameterOf(template, index)).toBeNull();
	});
});
