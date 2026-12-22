import { describe, expect, it } from "vitest";

import { typed } from "./typed";

describe(typed, () => {
	it("types the declarations of the code", () => {
		expect.assertions(1);

		const { checker, typeOf } = typed("export const count = 1;");

		expect(checker.typeToString(typeOf("count"))).toBe("1");
	});

	it("resolves the imports of the code as the package does", () => {
		expect.assertions(1);

		const { checker, typeOf } = typed('import type { Node } from "typescript";\nexport declare const node: Node;');

		expect(checker.typeToString(typeOf("node"))).toBe("Node");
	});
});
