import { describe, expect, it } from "vitest";

import { templateContexts } from "../testing/template-contexts";
import { asyncPipes } from "./async-pipes";

/** The async pipes of `template`, linted as a template file of the fixture project, by name and components. */
function asyncIn(name: string, template: string): [string, string[], boolean][] {
	return asyncPipes(templateContexts(name, template)).map(({ components, everywhere, finding }) => [
		finding.name,
		components,
		everywhere
	]);
}

describe(asyncPipes, { timeout: 60_000 }, () => {
	it("gives the AsyncPipe of @angular/common, and leaves the other pipes", () => {
		expect.assertions(1);

		expect(asyncIn("card.html", "{{ title | uppercase }} {{ total$ | async }}")).toStrictEqual([
			["async", ["Card"], true]
		]);
	});

	it("gives each use of the pipe", () => {
		expect.assertions(1);

		expect(asyncIn("card.html", "{{ total$ | async }} {{ total$ | async }}")).toHaveLength(2);
	});

	it("gives the components in which async is the AsyncPipe of @angular/common, when it is not in each", () => {
		expect.assertions(1);

		expect(asyncIn("shared.html", "{{ total$ | async }}")).toStrictEqual([["async", ["First", "Second"], false]]);
	});

	it("gives no pipe without contexts", () => {
		expect.assertions(1);

		expect(asyncPipes([])).toStrictEqual([]);
	});
});
