import ts from "typescript";
import { describe, expect, it } from "vitest";

import { typed } from "../testing/typed";
import { hasFlags } from "./has-flags";

const { typeOf } = typed(["export declare const text: string;", "export declare const count: number;"].join("\n"));

describe(hasFlags, () => {
	it("tells a type that has one of the flags", () => {
		expect.assertions(1);

		expect(hasFlags(typeOf("text"), ts.TypeFlags.String | ts.TypeFlags.Number)).toBe(true);
	});

	it("tells a type that has none of the flags", () => {
		expect.assertions(1);

		expect(hasFlags(typeOf("count"), ts.TypeFlags.String | ts.TypeFlags.Undefined)).toBe(false);
	});
});
