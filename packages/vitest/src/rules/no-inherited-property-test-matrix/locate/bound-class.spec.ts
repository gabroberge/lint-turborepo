import { sourceFrom } from "@gabroberge/typescript-ast";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { boundClass } from "./bound-class";

function boundClassName(code: string, name: string): string | null {
	const source = sourceFrom(ts, code);
	const [statement] = source.statements;
	if (statement === undefined) {
		throw new Error(`No statement in: ${code}`);
	}

	const bound = boundClass(ts, statement, name, source);
	if (bound === null || bound === "unresolved") {
		return bound;
	}

	return bound.displayName;
}

describe(boundClass, () => {
	it("should resolve a class declaration", () => {
		expect.assertions(1);

		expect(boundClassName("class BaseDto {}", "BaseDto")).toBe("BaseDto");
	});

	it("should resolve a const class expression by its own name when it has one", () => {
		expect.assertions(2);

		expect(boundClassName("const BaseDto = class {};", "BaseDto")).toBe("BaseDto");
		expect(boundClassName("const BaseDto = class Inner {};", "BaseDto")).toBe("Inner");
	});

	it("should leave a binding that can be reassigned unresolved", () => {
		expect.assertions(2);

		expect(boundClassName("let BaseDto = class {};", "BaseDto")).toBe("unresolved");
		expect(boundClassName("var BaseDto = class {};", "BaseDto")).toBe("unresolved");
	});

	it("should leave a const that is not a class unresolved", () => {
		expect.assertions(2);

		expect(boundClassName("const BaseDto = createDto();", "BaseDto")).toBe("unresolved");
		expect(boundClassName("declare const BaseDto: unknown;", "BaseDto")).toBe("unresolved");
	});

	it("should ignore a statement that does not bind the name", () => {
		expect.assertions(2);

		expect(boundClassName("class OtherDto {}", "BaseDto")).toBeNull();
		expect(boundClassName("const OtherDto = class {};", "BaseDto")).toBeNull();
	});
});
