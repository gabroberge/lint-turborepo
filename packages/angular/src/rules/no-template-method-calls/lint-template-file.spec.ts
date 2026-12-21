import { lines } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { lintTemplateFile } from "./lint-template-file";
import { lintTemplate } from "./testing/lint-template";
import { templateFileDir } from "./testing/template-file-dir";

const card = `${templateFileDir}/card.html`;

describe(lintTemplateFile, { timeout: 30_000 }, () => {
	it("reports a method call where the template file writes it", () => {
		expect.assertions(1);

		const code = lines("<h1>{{ title() }}</h1>", "", "\t<p>{{ format(title()) }}</p>");

		expect(lintTemplate(code, card)).toMatchObject([
			{
				column: 8,
				endColumn: 23,
				endLine: 3,
				line: 3,
				message:
					"`format` is called in the template. Read a signal, a computed signal or a pure pipe instead of calling a method.",
				messageId: "methodCall"
			}
		]);
	});

	it("accepts a template file that only reads signals", () => {
		expect.assertions(1);

		expect(lintTemplate("<h1>{{ title() }}</h1>", card)).toStrictEqual([]);
	});

	it("types the template with the template file's own typed parser options", () => {
		expect.assertions(1);

		const parserOptions = { projectService: true, tsconfigRootDir: templateFileDir };

		expect(lintTemplate("{{ format('') }}", card, parserOptions)).toMatchObject([{ messageId: "methodCall" }]);
	});

	it("reports a call once when the components sharing the template all call a method", () => {
		expect.assertions(1);

		expect(lintTemplate("<p>{{ format() }} {{ title() }}</p>", `${templateFileDir}/shared.html`)).toMatchObject([
			{ message: expect.stringContaining("`format`") as string },
			{ message: expect.stringContaining("`title`") as string }
		]);
	});

	it("reports nothing in a template file no component names", () => {
		expect.assertions(1);

		expect(lintTemplate("<p>{{ format() }}</p>", `${templateFileDir}/orphan.html`)).toStrictEqual([]);
	});
});
