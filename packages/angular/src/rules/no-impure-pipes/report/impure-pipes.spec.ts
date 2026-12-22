import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { impurePipes } from "./impure-pipes";

/** The impure pipes of `template`, linted as a template file of the fixture project, by name and components. */
function impureIn(name: string, template: string): [string, string[], boolean][] {
	return impurePipes(templateContexts(name, template)).map(({ components, everywhere, finding }) => [
		finding.name,
		components,
		everywhere
	]);
}

describe(impurePipes, { timeout: 60_000 }, () => {
	it("gives the impure pipes, and leaves the pure ones", () => {
		expect.assertions(1);

		expect(impureIn("card.html", "{{ title | uppercase }} {{ total$ | json }}")).toStrictEqual([
			["json", ["Card"], true]
		]);
	});

	it("leaves the AsyncPipe of @angular/common", () => {
		expect.assertions(1);

		expect(impureIn("card.html", "{{ total$ | async }}")).toStrictEqual([]);
	});

	it("gives an impure pipe of the application named async, where it is not the AsyncPipe of @angular/common", () => {
		expect.assertions(1);

		expect(impureIn("shared.html", "{{ total$ | async }}")).toStrictEqual([["async", ["Second"], false]]);
	});

	it("leaves a name Angular resolves to no pipe", () => {
		expect.assertions(1);

		expect(impureIn("card.html", "{{ title | missing }}")).toStrictEqual([]);
	});

	it("gives no pipe without contexts", () => {
		expect.assertions(1);

		expect(impurePipes([])).toStrictEqual([]);
	});

	describe("for components that share a template", () => {
		it("gives once a pipe that is impure in each of them", () => {
			expect.assertions(1);

			expect(impureIn("shared.html", "{{ title | poll }}")).toStrictEqual([["poll", ["First", "Second"], true]]);
		});

		it("gives the components in which a pipe is impure, when it is not in each", () => {
			expect.assertions(1);

			expect(impureIn("shared.html", "{{ title | label }}")).toStrictEqual([["label", ["Second"], false]]);
		});
	});
});
