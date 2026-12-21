import { describe, expect, it } from "vitest";

import { templateFileContext } from "./template-file-context";

describe(templateFileContext, () => {
	it("carries the working directory and the parser options", () => {
		expect.assertions(1);

		const context = templateFileContext("/app", { projectService: true });

		expect({ cwd: context.cwd, languageOptions: context.languageOptions }).toStrictEqual({
			cwd: "/app",
			languageOptions: { parserOptions: { projectService: true } }
		});
	});
});
