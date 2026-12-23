import { describe, expect, it } from "vitest";

import { releaseSuiteScoped, suiteScoped } from "./suite-scoped";

describe(suiteScoped, () => {
	it("creates nothing before the value is asked for", () => {
		expect.assertions(1);

		let created = 0;

		suiteScoped(() => {
			created += 1;

			return {};
		});

		expect(created).toBe(0);
	});

	it("gives the same value each time", () => {
		expect.assertions(1);

		const value = suiteScoped(() => ({}));

		expect(value()).toBe(value());
	});

	it("creates a value that is undefined once", () => {
		expect.assertions(1);

		let created = 0;
		const value = suiteScoped(() => {
			created += 1;
		});

		value();
		value();

		expect(created).toBe(1);
	});

	it("asks again after a creation that threw", () => {
		expect.assertions(2);

		let created = 0;
		const value = suiteScoped(() => {
			created += 1;

			if (created === 1) {
				throw new Error("failed");
			}

			return created;
		});

		expect(value).toThrow("failed");
		expect(value()).toBe(2);
	});
});

describe(releaseSuiteScoped, () => {
	it("has a value created again when it is next asked for", () => {
		expect.assertions(1);

		const value = suiteScoped(() => ({}));
		const first = value();

		releaseSuiteScoped();

		expect(value()).not.toBe(first);
	});

	it("releases every value held", () => {
		expect.assertions(2);

		const card = suiteScoped(() => ({}));
		const panel = suiteScoped(() => ({}));
		const held = [card(), panel()];

		releaseSuiteScoped();

		expect(card()).not.toBe(held[0]);
		expect(panel()).not.toBe(held[1]);
	});

	it("keeps a value created since the last release", () => {
		expect.assertions(1);

		const value = suiteScoped(() => ({}));

		value();
		releaseSuiteScoped();

		const second = value();

		expect(value()).toBe(second);
	});
});
