import { describe, expect, it } from "vitest";

import { typeText } from "../testing/type-text";
import { hostSource } from "../testing/typed-host";
import { callReturnType } from "./call-return-type";
import { isFieldState } from "./is-field-state";

const { typeOf } = hostSource;

describe(isFieldState, () => {
	it("accepts the FieldState that a Signal Forms field returns", () => {
		expect.assertions(1);

		const returned = callReturnType(typeOf("email"));

		expect(returned !== null && isFieldState(returned)).toBe(true);
	});

	it("rejects a FieldState that @angular/forms does not declare", () => {
		expect.assertions(2);

		const returned = callReturnType(typeOf("ownFieldState"));

		expect(typeText(returned)).toBe("FieldState");
		expect(returned !== null && isFieldState(returned)).toBe(false);
	});

	it("rejects another type", () => {
		expect.assertions(1);

		expect(isFieldState(typeOf("holder"))).toBe(false);
	});
});
