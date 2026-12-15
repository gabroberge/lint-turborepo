import { describe, expect, it } from "vitest";

import { pluginConfig } from "./plugin-config";

describe(pluginConfig, () => {
	it("registers the plugin under the namespace", () => {
		expect.assertions(1);

		const plugin = { rules: {} };

		expect(pluginConfig("test", plugin, {}).plugins).toStrictEqual({ test: plugin });
	});

	it("prefixes each rule name with the namespace", () => {
		expect.assertions(1);

		expect(
			pluginConfig("test", { rules: {} }, { first: "error", second: ["warn", { option: true }] }).rules
		).toStrictEqual({ "test/first": "error", "test/second": ["warn", { option: true }] });
	});

	it("applies to TypeScript files", () => {
		expect.assertions(1);

		expect(pluginConfig("test", { rules: {} }, {}).files).toStrictEqual(["**/*.ts"]);
	});
});
