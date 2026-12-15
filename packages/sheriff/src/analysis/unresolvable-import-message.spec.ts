import { describe, expect, it } from "vitest";

import { unresolvableImportMessage } from "./unresolvable-import-message";

describe(unresolvableImportMessage, () => {
	const imports = {
		importedPaths: [],
		rawImportByPath: new Map<string, string>(),
		unresolvableImports: new Set(["./missing", "missing-package"])
	};

	it("reports an unresolvable relative import", () => {
		expect.assertions(1);

		expect(unresolvableImportMessage(imports, "./missing")).toBe("import ./missing cannot be resolved");
	});

	it.each([
		["an unresolvable package import", "missing-package"],
		["a resolved import", "./value"]
	])("ignores %s", (_, importCommand) => {
		expect.assertions(1);

		expect(unresolvableImportMessage(imports, importCommand)).toBeUndefined();
	});
});
