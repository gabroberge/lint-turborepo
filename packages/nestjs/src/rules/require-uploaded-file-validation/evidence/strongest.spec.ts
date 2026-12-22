import { describe, expect, it } from "vitest";

import type { Evidence } from "./evidence";
import { strongest } from "./strongest";

describe(strongest, () => {
	describe("when one source declares the protection", () => {
		it("returns declared, whatever the others show", () => {
			expect.assertions(1);

			expect(strongest(["absent", "unknown", "declared", "configured"])).toBe("declared");
		});
	});

	describe("when no source declares the protection", () => {
		it.each<[Evidence, Evidence[]]>([
			["configured", ["absent", "unknown", "configured"]],
			["unknown", ["absent", "unknown"]],
			["absent", ["absent", "absent"]]
		])("returns %s for the strongest of the sources", (expected, evidences) => {
			expect.assertions(1);

			expect(strongest(evidences)).toBe(expected);
		});
	});

	describe("when there is no source", () => {
		it("returns absent", () => {
			expect.assertions(1);

			expect(strongest([])).toBe("absent");
		});
	});
});
