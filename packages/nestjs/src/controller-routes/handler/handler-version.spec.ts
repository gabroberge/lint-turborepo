import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { RouteVersion } from "../version/route-version";
import { handlerVersion } from "./handler-version";

const controllerVersion: RouteVersion = { kind: "resolved", values: ["1"] };

/** The version of the method of `code` decorated with `decorator`, in a controller that declares `inherited`. */
function version(decorator: string, inherited: RouteVersion | null): (RouteVersion | null)[] {
	const code = lines(
		'import { Get, Version, VERSION_NEUTRAL } from "@nestjs/common";',
		"class UsersController {",
		`\t${decorator}`,
		"\t@Get()",
		"\thandle() {}",
		"}"
	);

	return visitCode<RouteVersion | null>(code, "users.controller.ts", (context, collect) => ({
		MethodDefinition(node) {
			collect(handlerVersion(context.sourceCode, node, inherited));
		}
	}));
}

describe(handlerVersion, () => {
	describe("when the method has its own @Version", () => {
		it("returns a literal version in place of the controller's", () => {
			expect.assertions(1);

			expect(version('@Version("2")', controllerVersion)).toStrictEqual([{ kind: "resolved", values: ["2"] }]);
		});

		it("returns the versions of an array", () => {
			expect.assertions(1);

			expect(version('@Version(["2", "3"])', null)).toStrictEqual([{ kind: "resolved", values: ["2", "3"] }]);
		});

		it("marks a version that is not a literal unresolved", () => {
			expect.assertions(1);

			expect(version("@Version(VERSION_NEUTRAL)", controllerVersion)).toStrictEqual([{ kind: "unresolved" }]);
		});
	});

	describe("when the method has no @Version", () => {
		it("returns the version of the controller", () => {
			expect.assertions(1);

			expect(version("", controllerVersion)).toStrictEqual([controllerVersion]);
		});

		it("returns null in a controller without a version", () => {
			expect.assertions(1);

			expect(version("", null)).toStrictEqual([null]);
		});
	});
});
