import {
	identifier,
	objectExpression,
	parenthesizedExpression,
	property,
	stringLiteral,
	withRange
} from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { fixtureDir } from "../testing/fixture-dir";
import { componentTemplate } from "./component-template";

const filename = `${fixtureDir}/component.ts`;

describe(componentTemplate, () => {
	describe("a template", () => {
		const source = '"{{ title() }}"';
		const template = withRange(stringLiteral("{{ title() }}"), 0, source.length);

		it("gives the inline template", () => {
			expect.assertions(1);

			expect(
				componentTemplate(objectExpression([property(identifier("template"), template)]), source, filename)
			).toStrictEqual({ kind: "inline", node: template, start: 1, text: "{{ title() }}" });
		});

		it("locates the template inside wrappers", () => {
			expect.assertions(1);

			const metadata = objectExpression([property(identifier("template"), parenthesizedExpression(template))]);

			expect(componentTemplate(metadata, source, filename)).toMatchObject({ node: template, start: 1 });
		});
	});

	describe("a templateUrl", () => {
		it("reads the file, resolved from the component file", () => {
			expect.assertions(1);

			const url = stringLiteral("./templates/method-call.html");
			const file = `${fixtureDir}/templates/method-call.html`;

			expect(
				componentTemplate(objectExpression([property(identifier("templateUrl"), url)]), "", filename)
			).toStrictEqual({ file, kind: "external", node: url, text: readFileSync(file, "utf8") });
		});

		it("gives null for a missing file", () => {
			expect.assertions(1);

			const metadata = objectExpression([property(identifier("templateUrl"), stringLiteral("./missing.html"))]);

			expect(componentTemplate(metadata, "", filename)).toBeNull();
		});
	});

	it.each([
		["metadata without a template", [property(identifier("selector"), stringLiteral("app-root"))]],
		["a template that is not a static string", [property(identifier("template"), identifier("markup"))]],
		[
			"a computed template key",
			[property(identifier("template"), stringLiteral("{{ title() }}"), { computed: true })]
		]
	])("gives null for %s", (_name, properties) => {
		expect.assertions(1);

		expect(componentTemplate(objectExpression(properties), "", filename)).toBeNull();
	});
});
