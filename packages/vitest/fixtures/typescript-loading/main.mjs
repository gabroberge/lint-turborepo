import { Linter } from "eslint";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

import plugin from "../../dist/index.mjs";

const packageRoot = fileURLToPath(new URL("../../", import.meta.url));
const linter = new Linter({ configType: "flat", cwd: packageRoot });
const loadedModules = createRequire(import.meta.url).cache;
const everyRule = [{ files: ["**/*.js"], ...plugin.configs.all }];

function typescriptIsLoaded() {
	return Object.keys(loadedModules).some((file) => file.includes("/node_modules/typescript/"));
}

function reportedRules(code) {
	const messages = linter.verify(code, everyRule, { filename: `${packageRoot}fixtures/example.spec.js` });

	return [...new Set(messages.map((message) => message.ruleId))].join(", ");
}

console.log(`plugin imported, typescript loaded: ${typescriptIsLoaded()}`);

// A test that covers no property on its own: no rule has a class to look for.
const withoutCoverage = `
describe("a suite", () => {
	describe("a subject", () => {
		it("adds", () => {
			expect(1 + 1).toBe(2);
		});

		it("joins", () => {
			expect(["a", "b"].join("")).toBe("ab");
		});
	});
});
`;

console.log(`every rule reports ${reportedRules(withoutCoverage)}, typescript loaded: ${typescriptIsLoaded()}`);

const inheritedCoverage = `
class BaseDto {
	inheritedField;
}

class DerivedDto extends BaseDto {
	ownField;
}

describe("a suite", () => {
	describe("a subject", () => {
		it("transforms the inherited field", async () => {
			const dto = await pipe.transform({ inheritedField: "1" });

			expect(dto).toEqual({ inheritedField: 1 });
		});
	});
});
`;

console.log(`every rule reports ${reportedRules(inheritedCoverage)}, typescript loaded: ${typescriptIsLoaded()}`);
