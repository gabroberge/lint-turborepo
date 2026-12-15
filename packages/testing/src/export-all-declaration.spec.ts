import { describe, expect, it } from "vitest";

import { exportAllDeclaration } from "./export-all-declaration";
import { stringLiteral } from "./string-literal";

describe(exportAllDeclaration, () => {
	it("builds a re-export of every name of the source", () => {
		expect.assertions(1);

		const source = stringLiteral("./module");

		expect(exportAllDeclaration(source)).toStrictEqual({
			attributes: [],
			exported: null,
			exportKind: "value",
			source,
			type: "ExportAllDeclaration"
		});
	});
});
