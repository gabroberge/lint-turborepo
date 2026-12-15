import { describe, expect, it } from "vitest";

import { exportNamedDeclaration } from "./export-named-declaration";
import { stringLiteral } from "./string-literal";

describe(exportNamedDeclaration, () => {
	it("builds an export without a source by default", () => {
		expect.assertions(1);

		expect(exportNamedDeclaration().source).toBeNull();
	});

	it("builds a re-export of the source", () => {
		expect.assertions(1);

		const source = stringLiteral("./module");

		expect(exportNamedDeclaration(source)).toStrictEqual({
			attributes: [],
			declaration: null,
			exportKind: "value",
			source,
			specifiers: [],
			type: "ExportNamedDeclaration"
		});
	});
});
