import {
	callExpression,
	identifier,
	memberExpression,
	propertyDefinition,
	thisExpression
} from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { describe, expect, it } from "vitest";

import { keepsFieldReadOrder } from "./keeps-field-read-order";

function field(name: string, ...reads: string[]): ESTree.PropertyDefinition {
	const args = reads.map((read) => memberExpression(thisExpression(), identifier(read)));

	return propertyDefinition(identifier(name), { value: callExpression(identifier("inject"), args) });
}

describe(keepsFieldReadOrder, () => {
	it("accepts fields without reads", () => {
		expect.assertions(1);

		const router = field("router");
		const api = field("api");

		expect(keepsFieldReadOrder([router, api], [api, router])).toBe(true);
	});

	it("accepts fields without a value", () => {
		expect.assertions(1);

		const router = propertyDefinition(identifier("router"));
		const api = field("api");

		expect(keepsFieldReadOrder([router, api], [api, router])).toBe(true);
	});

	it("rejects an order that moves a reader before the field it reads", () => {
		expect.assertions(1);

		const store = field("store");
		const feature = field("feature", "store");

		expect(keepsFieldReadOrder([store, feature], [feature, store])).toBe(false);
	});

	it("rejects an order that moves a reader after a field it read before its initialization", () => {
		expect.assertions(1);

		const alpha = field("alpha", "zeta");
		const zeta = field("zeta");
		const beta = field("beta");

		expect(keepsFieldReadOrder([zeta, beta, alpha], [alpha, beta, zeta])).toBe(false);
	});

	it("accepts an order that keeps the read field first", () => {
		expect.assertions(1);

		const config = field("config");
		const http = field("http", "config");
		const api = field("api");

		expect(keepsFieldReadOrder([config, http, api], [api, config, http])).toBe(true);
	});

	it("ignores reads of other members and of the field itself", () => {
		expect.assertions(1);

		const router = field("router", "injector", "router");
		const api = field("api");

		expect(keepsFieldReadOrder([router, api], [api, router])).toBe(true);
	});
});
