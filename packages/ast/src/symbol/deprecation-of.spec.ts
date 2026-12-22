import { lines } from "@gabroberge/oxlint-testing";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import type { Deprecation } from "./deprecation-of";
import { deprecationOf } from "./deprecation-of";

const { typeOf } = typed(
	lines(
		"export class Api {",
		"	/** @deprecated Use `current` instead. */",
		"	legacy = 1;",
		"	/**",
		"	 * The former value.",
		"	 *",
		"	 * @deprecated Use",
		"	 *   `current` instead.",
		"	 */",
		"	wrapped = 1;",
		"	/** @deprecated */",
		"	bare = 1;",
		"	/** The value. */",
		"	current = 1;",
		"	/** @deprecated Pass a number. */",
		"	overloaded(value: string): string;",
		"	overloaded(value: number): string;",
		"	overloaded(value: unknown): string {",
		"		return String(value);",
		"	}",
		"	/** @deprecated Gone. */",
		"	removed(value: string): string;",
		"	/** @deprecated Gone. */",
		"	removed(value: number): string;",
		"	/** @deprecated Gone. */",
		"	removed(value: unknown): string {",
		"		return String(value);",
		"	}",
		"}",
		"export declare const api: Api;"
	)
);

/** The deprecation of the member `name` of the `Api` class. Throws when the class has no such member. */
function deprecationOfMember(name: string): Deprecation | null {
	const member = typeOf("api").getProperty(name);
	if (member === undefined) {
		throw new Error(`Api has no member ${name}`);
	}

	return deprecationOf(ts, member);
}

describe(deprecationOf, () => {
	it("gives the reason of a deprecated declaration", () => {
		expect.assertions(1);

		expect(deprecationOfMember("legacy")).toStrictEqual({ reason: "Use `current` instead." });
	});

	it("gives a reason written over several lines on one line", () => {
		expect.assertions(1);

		expect(deprecationOfMember("wrapped")).toStrictEqual({ reason: "Use `current` instead." });
	});

	it("gives no reason for a tag that says nothing", () => {
		expect.assertions(1);

		expect(deprecationOfMember("bare")).toStrictEqual({ reason: null });
	});

	it("gives the deprecation of a member whose every declaration is deprecated", () => {
		expect.assertions(1);

		expect(deprecationOfMember("removed")).toStrictEqual({ reason: "Gone." });
	});

	it.each([
		["a declaration that is not deprecated", "current"],
		["a member with a declaration that is not deprecated", "overloaded"]
	])("gives nothing for %s", (_name, member) => {
		expect.assertions(1);

		expect(deprecationOfMember(member)).toBeNull();
	});
});
