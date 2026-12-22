import { identifier, stringLiteral } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { resolvedPath } from "../../../controller-routes";
import { literalPaths } from "./literal-paths";

describe(literalPaths, () => {
	describe("when every path is written in the decorator", () => {
		it("returns the paths in order", () => {
			expect.assertions(1);

			const paths = [resolvedPath(stringLiteral("active"), "active"), resolvedPath(stringLiteral(":id"), ":id")];

			expect(literalPaths(paths)).toStrictEqual(["active", ":id"]);
		});

		it("returns the root for a decorator without an argument", () => {
			expect.assertions(1);

			expect(literalPaths([resolvedPath(null, "")])).toStrictEqual([""]);
		});
	});

	describe("when a path is read through a constant", () => {
		it("returns null", () => {
			expect.assertions(1);

			const paths = [resolvedPath(stringLiteral("active"), "active"), resolvedPath(identifier("USERS"), "users")];

			expect(literalPaths(paths)).toBeNull();
		});
	});

	describe("when a path is unresolved", () => {
		it("returns null", () => {
			expect.assertions(1);

			const paths = [
				resolvedPath(stringLiteral("active"), "active"),
				{ kind: "unresolved", node: identifier("dynamicPath") } as const
			];

			expect(literalPaths(paths)).toBeNull();
		});
	});
});
