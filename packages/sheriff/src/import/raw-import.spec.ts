import { describe, expect, it } from "vitest";

import { rawImport } from "./raw-import";

describe(rawImport, () => {
	const imports = {
		importedPaths: ["/root/value.ts"],
		rawImportByPath: new Map([["/root/value.ts", "./value"]]),
		unresolvableImports: new Set<string>()
	};

	it("returns the import text of a resolved path", () => {
		expect.assertions(1);

		expect(rawImport(imports, "/root/value.ts")).toBe("./value");
	});

	it("falls back to the path itself", () => {
		expect.assertions(1);

		expect(rawImport(imports, "/root/other.ts")).toBe("/root/other.ts");
	});
});
