import { describe, expect, it } from "vitest";

import { isNestPackage } from "./is-nest-package";

describe(isNestPackage, () => {
	describe("when the callee is imported from a @nestjs package", () => {
		it("accepts a static method of a class of the package", () => {
			expect.assertions(1);

			expect(
				isNestPackage({ kind: "import", members: ["setup"], name: "SwaggerModule", source: "@nestjs/swagger" })
			).toBe(true);
		});
	});

	describe("when the callee is anything else", () => {
		it("refuses an import from another package", () => {
			expect.assertions(1);

			expect(isNestPackage({ kind: "import", members: [], name: "helmet", source: "helmet" })).toBe(false);
		});

		it("refuses an import from a package whose name only starts like the scope", () => {
			expect.assertions(1);

			expect(isNestPackage({ kind: "import", members: [], name: "setup", source: "@nestjs-extras/setup" })).toBe(
				false
			);
		});

		it("refuses a global with a name of the framework", () => {
			expect.assertions(1);

			expect(isNestPackage({ kind: "global", members: ["setup"], name: "SwaggerModule" })).toBe(false);
		});

		it("refuses an unknown callee", () => {
			expect.assertions(1);

			expect(isNestPackage({ kind: "unknown" })).toBe(false);
		});
	});
});
