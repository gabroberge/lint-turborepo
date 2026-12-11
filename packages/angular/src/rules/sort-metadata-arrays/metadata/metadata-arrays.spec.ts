import {
	arrayExpression,
	callExpression,
	decorator,
	identifier,
	memberExpression,
	objectExpression,
	property,
	stringLiteral
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { metadataArrays } from "./metadata-arrays";

function decorated(name: ESTree.Expression, metadata: ESTree.Expression): ESTree.Decorator {
	return decorator(callExpression(name, [metadata]));
}

describe(metadataArrays, () => {
	it("returns the arrays of the sorted keys", () => {
		expect.assertions(1);

		const key = identifier("imports");
		const array = arrayExpression([identifier("AsyncPipe")]);
		const metadata = objectExpression([
			property(key, array),
			property(identifier("providers"), arrayExpression()),
			property(identifier("selector"), stringLiteral("app-root"))
		]);

		expect(metadataArrays(decorated(identifier("Component"), metadata), false)).toStrictEqual([
			{ array, decorator: "Component", key, keyName: "imports" }
		]);
	});

	it("adds the order-sensitive arrays when asked", () => {
		expect.assertions(1);

		const metadata = objectExpression([property(identifier("providers"), arrayExpression())]);

		expect(metadataArrays(decorated(identifier("Directive"), metadata), true)).toHaveLength(1);
	});

	it("reads a namespaced decorator and a quoted key", () => {
		expect.assertions(1);

		const metadata = objectExpression([property(stringLiteral("declarations"), arrayExpression())]);
		const name = memberExpression(identifier("ng"), identifier("NgModule"));

		expect(metadataArrays(decorated(name, metadata), false)).toMatchObject([
			{ decorator: "NgModule", keyName: "declarations" }
		]);
	});

	it("skips a computed key and a value that is not an array literal", () => {
		expect.assertions(1);

		const metadata = objectExpression([
			property(identifier("imports"), arrayExpression(), { computed: true }),
			property(identifier("schemas"), identifier("shared"))
		]);

		expect(metadataArrays(decorated(identifier("Component"), metadata), false)).toStrictEqual([]);
	});

	it("skips metadata that is not an object literal", () => {
		expect.assertions(1);

		expect(metadataArrays(decorated(identifier("Component"), identifier("metadata")), false)).toStrictEqual([]);
	});

	it("skips a decorator without metadata arrays", () => {
		expect.assertions(1);

		const metadata = objectExpression([property(identifier("imports"), arrayExpression())]);

		expect(metadataArrays(decorated(identifier("Injectable"), metadata), true)).toStrictEqual([]);
	});

	it("skips a decorator that is not called", () => {
		expect.assertions(1);

		expect(metadataArrays(decorator(identifier("Component")), false)).toStrictEqual([]);
	});
});
