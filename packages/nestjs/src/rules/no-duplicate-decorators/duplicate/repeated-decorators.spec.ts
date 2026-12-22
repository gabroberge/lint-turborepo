import { describe, expect, it } from "vitest";

import { singleValue } from "../testing/single-value";
import { repeatedDecorators } from "./repeated-decorators";

describe(repeatedDecorators, () => {
	describe("when a group has several decorators", () => {
		it("returns the second one with the first", () => {
			expect.assertions(1);

			const first = singleValue("HttpCode");
			const second = singleValue("HttpCode");

			expect(repeatedDecorators([first, second])).toStrictEqual([{ first, repeated: second }]);
		});

		it("returns each later one with the first", () => {
			expect.assertions(1);

			const first = singleValue("Get", "http-method");
			const second = singleValue("Post", "http-method");
			const third = singleValue("Get", "http-method");

			expect(repeatedDecorators([first, second, third])).toStrictEqual([
				{ first, repeated: second },
				{ first, repeated: third }
			]);
		});

		it("looks through the decorators of other groups", () => {
			expect.assertions(1);

			const first = singleValue("Controller");
			const second = singleValue("Controller");

			expect(repeatedDecorators([first, singleValue("Injectable"), second])).toStrictEqual([
				{ first, repeated: second }
			]);
		});
	});

	describe("when every group has one decorator", () => {
		it("returns nothing for different groups", () => {
			expect.assertions(1);

			expect(repeatedDecorators([singleValue("Controller"), singleValue("Injectable")])).toStrictEqual([]);
		});

		it("returns nothing for one group name under two origins", () => {
			expect.assertions(1);

			const decorators = [singleValue("Controller"), singleValue("Controller", "Controller", "configured")];

			expect(repeatedDecorators(decorators)).toStrictEqual([]);
		});

		it("returns nothing without decorators", () => {
			expect.assertions(1);

			expect(repeatedDecorators([])).toStrictEqual([]);
		});
	});
});
