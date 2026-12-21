import { stringLiteral } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { fixtureDir } from "../testing/fixture-dir";
import { externalTemplate } from "./external-template";

describe(externalTemplate, () => {
	const node = stringLiteral("./templates/method-call.html");

	it("reads the template file", () => {
		expect.assertions(1);

		const file = `${fixtureDir}/templates/method-call.html`;

		expect(externalTemplate(node, file)).toStrictEqual({
			file,
			kind: "external",
			node,
			text: readFileSync(file, "utf8")
		});
	});

	it("gives null for a missing file", () => {
		expect.assertions(1);

		expect(externalTemplate(node, `${fixtureDir}/missing.html`)).toBeNull();
	});
});
