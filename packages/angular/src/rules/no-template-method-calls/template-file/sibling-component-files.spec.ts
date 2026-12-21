import { describe, expect, it } from "vitest";

import { templateFileDir } from "../testing/template-file-dir";
import { siblingComponentFiles } from "./sibling-component-files";

describe(siblingComponentFiles, () => {
	it("keeps the TypeScript files that mention templateUrl and the template's name", () => {
		expect.assertions(1);

		expect(siblingComponentFiles(`${templateFileDir}/card.html`)).toStrictEqual([`${templateFileDir}/card.ts`]);
	});

	it("finds every file that may declare a component of a shared template", () => {
		expect.assertions(1);

		expect(siblingComponentFiles(`${templateFileDir}/shared.html`)).toStrictEqual([`${templateFileDir}/shared.ts`]);
	});

	it("finds none for a template no file names", () => {
		expect.assertions(1);

		expect(siblingComponentFiles(`${templateFileDir}/orphan.html`)).toStrictEqual([]);
	});
});
