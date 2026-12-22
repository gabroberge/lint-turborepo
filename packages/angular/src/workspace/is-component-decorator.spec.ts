import { callExpression, decorator, identifier, memberExpression } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { isComponentDecorator } from "./is-component-decorator";

describe(isComponentDecorator, () => {
	it.each([
		["@Component()", callExpression(identifier("Component"))],
		["@core.Component()", callExpression(memberExpression(identifier("core"), identifier("Component")))]
	])("accepts %s", (_name, expression) => {
		expect.assertions(1);

		expect(isComponentDecorator(decorator(expression))).toBe(true);
	});

	it.each([
		["another decorator, @Directive()", callExpression(identifier("Directive"))],
		["a decorator that is not called, @Component", identifier("Component")]
	])("rejects %s", (_name, expression) => {
		expect.assertions(1);

		expect(isComponentDecorator(decorator(expression))).toBe(false);
	});
});
