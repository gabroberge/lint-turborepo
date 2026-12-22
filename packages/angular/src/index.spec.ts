import { describe, expect, it } from "vitest";

import plugin from "./index";

describe("angular plugin", () => {
	describe("rules of component files only", () => {
		it.each(["no-unused-component-members", "prefer-protected-template-members"])(
			"registers %s, which no template file needs",
			(name) => {
				expect.assertions(2);

				expect(plugin.rules[name]).toBeDefined();
				expect(plugin.configs.templates.rules).not.toHaveProperty(`angular/${name}`);
			}
		);
	});

	describe("templates preset", () => {
		it("turns on only the rules that lint template files", () => {
			expect.assertions(1);

			expect(plugin.configs.templates.rules).toStrictEqual({
				"angular/no-async-pipe": "warn",
				"angular/no-deprecated-template-api": "error",
				"angular/no-impure-pipes": "error",
				"angular/no-missing-directive-imports": "warn",
				"angular/no-non-reactive-template-reads": "warn",
				"angular/no-shadowed-template-members": "error",
				"angular/no-signal-writes-in-rendering-context": "error",
				"angular/no-template-method-calls": "error",
				"angular/no-unnecessary-template-condition": "error",
				"angular/no-unnecessary-template-type-assertion": "error",
				"angular/no-unsafe-template-argument": "error",
				"angular/no-unsafe-template-assignment": "error",
				"angular/no-unsafe-template-call": "error",
				"angular/no-unsafe-template-member-access": "error",
				"angular/no-unstable-track-expression": "error",
				"angular/no-unwrapped-template-async-values": "error",
				"angular/prefer-exhaustive-template-switch": "error",
				"angular/restrict-template-interpolation": "error",
				"angular/restrict-template-plus-operands": "error",
				"angular/strict-boolean-template-expressions": "error"
			});
		});

		it("registers the plugin", () => {
			expect.assertions(1);

			expect(plugin.configs.templates.plugins).toStrictEqual({ angular: plugin });
		});
	});
});
