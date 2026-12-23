import { describe, expect, it } from "vitest";

import { oxlintConfig } from "./oxlint-config";

describe(oxlintConfig, () => {
	it("turns every category of Oxlint's own rules off", () => {
		expect.assertions(1);

		expect(JSON.parse(oxlintConfig("./plugin.mjs", {}))).toHaveProperty("categories", {
			correctness: "off",
			nursery: "off",
			pedantic: "off",
			perf: "off",
			restriction: "off",
			style: "off",
			suspicious: "off"
		});
	});

	it("loads the plugin as the only JS plugin", () => {
		expect.assertions(1);

		expect(JSON.parse(oxlintConfig("./plugin.mjs", {}))).toHaveProperty("jsPlugins", ["./plugin.mjs"]);
	});

	it("passes the rules through with their entries", () => {
		expect.assertions(1);

		const rules = {
			"nestjs/no-forward-ref": "error",
			"nestjs/ordered-routes": ["error", { methodOrder: ["Get"] }]
		};

		expect(JSON.parse(oxlintConfig("./plugin.mjs", rules))).toHaveProperty("rules", rules);
	});
});
