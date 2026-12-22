import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { templateParts } from "./template-parts";

/** The parts of the template literal of `code`, where an interpolated `known` is "users" and anything else unknown. */
function parts(code: string): (string | null)[] {
	const [found] = visitCode<(string | null)[]>(lines(code), "index.ts", (_context, collect) => ({
		TemplateLiteral(node) {
			collect(
				templateParts(node, (expression) => {
					if (expression.type === "Identifier" && expression.name === "known") {
						return "users";
					}

					return null;
				})
			);
		}
	}));

	return found ?? [];
}

describe(templateParts, () => {
	describe("when the template has no interpolation", () => {
		it("returns its text", () => {
			expect.assertions(1);

			expect(parts("`users/:id`;")).toStrictEqual(["users/:id"]);
		});

		it("returns the cooked text of an escape", () => {
			expect.assertions(1);

			expect(parts("`a\\u0062`;")).toStrictEqual(["ab"]);
		});
	});

	describe("when the template interpolates expressions", () => {
		it("places each resolved expression between the texts around it", () => {
			expect.assertions(1);

			expect(parts("`api/${known}/:id`;")).toStrictEqual(["api/", "users", "/:id"]);
		});

		it("keeps an unknown expression as null", () => {
			expect.assertions(1);

			expect(parts("`${known}/${other}`;")).toStrictEqual(["", "users", "/", null, ""]);
		});
	});
});
