import { describe, expect, it } from "vitest";

import { projectFiles } from "./project-files";

describe(projectFiles, () => {
	it("keeps the files", () => {
		expect.assertions(1);

		expect(projectFiles({ "card.ts": "export {};" })).toMatchObject({ "card.ts": "export {};" });
	});

	it("adds a tsconfig.json that includes every TypeScript file", () => {
		expect.assertions(1);

		expect(JSON.parse(projectFiles({})["tsconfig.json"] ?? "")).toMatchObject({ include: ["**/*.ts"] });
	});
});
