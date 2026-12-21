import { describe, expect, it } from "vitest";

import { templateFileContext } from "../testing/template-file-context";
import { typedParserOptions } from "./typed-parser-options";

describe(typedParserOptions, () => {
	it.each([
		["project", { project: ["tsconfig.json"], tsconfigRootDir: "/repo" }],
		["projectService", { projectService: true, tsconfigRootDir: "/repo" }]
	])("keeps the template file's options when they set %s", (_name, parserOptions) => {
		expect.assertions(1);

		expect(typedParserOptions(templateFileContext("/cwd", parserOptions), "/repo/card.ts")).toStrictEqual({
			...parserOptions,
			disallowAutomaticSingleRunInference: true,
			filePath: "/repo/card.ts"
		});
	});

	it.each([
		["options without type information", { ecmaVersion: "latest" }],
		["no options", undefined]
	])("uses the project service from the working directory with %s", (_name, parserOptions) => {
		expect.assertions(1);

		expect(typedParserOptions(templateFileContext("/cwd", parserOptions), "/repo/card.ts")).toStrictEqual({
			disallowAutomaticSingleRunInference: true,
			filePath: "/repo/card.ts",
			projectService: true,
			tsconfigRootDir: "/cwd"
		});
	});
});
