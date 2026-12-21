import { describe, expect, it } from "vitest";

import { instanceOf } from "./instance-of";

class Shape {
	public readonly sides: number = 0;
}

class Square extends Shape {
	public override readonly sides: number = 4;
}

describe(instanceOf, () => {
	it("gives back an instance of the class", () => {
		expect.assertions(1);

		const square = new Square();

		expect(instanceOf(square, Shape)).toBe(square);
	});

	it.each([
		["an instance of another class", new Shape()],
		["undefined", undefined]
	])("throws for %s", (_name, value) => {
		expect.assertions(1);

		expect(() => instanceOf(value, Square)).toThrow("Expected an instance of Square");
	});
});
