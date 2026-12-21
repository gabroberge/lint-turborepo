import { describe, expect, it } from "vitest";

import { configFor } from "./config-for";
import type { PluginRule } from "./plugin-rule";

const errorRule: PluginRule = { create: () => ({}), defaultSeverity: "error", name: "error-rule" };
const warnRule: PluginRule = { create: () => ({}), defaultSeverity: "warn", name: "warn-rule" };
const plugin = { meta: { name: "example" }, rules: {} };

describe(configFor, () => {
	it("registers the plugin under its name", () => {
		expect.assertions(1);

		expect(configFor("example", plugin, [errorRule]).plugins).toStrictEqual({ example: plugin });
	});

	it("turns on the given rules at their default severity", () => {
		expect.assertions(1);

		expect(configFor("example", plugin, [errorRule, warnRule]).rules).toStrictEqual({
			"example/error-rule": "error",
			"example/warn-rule": "warn"
		});
	});
});
