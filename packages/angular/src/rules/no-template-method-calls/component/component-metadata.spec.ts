import {
	callExpression,
	decorator,
	identifier,
	memberExpression,
	objectExpression,
	property,
	stringLiteral
} from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { componentMetadata } from "./component-metadata";

describe(componentMetadata, () => {
	const metadata = objectExpression([property(identifier("selector"), stringLiteral("app-root"))]);

	it.each([
		["@Component({ … })", callExpression(identifier("Component"), [metadata])],
		[
			"@core.Component({ … })",
			callExpression(memberExpression(identifier("core"), identifier("Component")), [metadata])
		]
	])("reads the metadata of %s", (_name, expression) => {
		expect.assertions(1);

		expect(componentMetadata(decorator(expression))).toBe(metadata);
	});

	it.each([
		["another decorator", callExpression(identifier("Directive"), [metadata])],
		["a decorator that is not called", identifier("Component")],
		["a call without arguments", callExpression(identifier("Component"))],
		["metadata that is not an object literal", callExpression(identifier("Component"), [identifier("config")])]
	])("gives null for %s", (_name, expression) => {
		expect.assertions(1);

		expect(componentMetadata(decorator(expression))).toBeNull();
	});
});
