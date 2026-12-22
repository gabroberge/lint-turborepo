import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { unsafeAssignments } from "./unsafe-assignments";

/** The unsafe assignments of the template of the fixture component, as the input and the type it accepts. */
function assignmentsIn(template: string): string[][] {
	const { context } = inlineContext(template);

	return unsafeAssignments(context).map((assignment) => [assignment.input, assignment.accepted]);
}

describe(unsafeAssignments, { timeout: 60_000 }, () => {
	it("gives the input and the type it accepts", () => {
		expect.assertions(1);

		expect(assignmentsIn('<app-card [title]="payload.a" [count]="payload.b" />')).toStrictEqual([
			["title", "string"],
			["count", "string | number"]
		]);
	});

	it("gives the span of the bound expression", () => {
		expect.assertions(1);

		const { code, context } = inlineContext('<app-card [title]="payload.title" />');
		const start = code.indexOf("payload.title");

		expect(unsafeAssignments(context).map((assignment) => assignment.span)).toStrictEqual([
			{ end: start + "payload.title".length, start }
		]);
	});

	it("gives nothing for inputs that accept anything, typed values and casts", () => {
		expect.assertions(1);

		expect(
			assignmentsIn(
				'<app-card [anything]="payload" [anyAny]="payload" [title]="label" [required]="$any(payload)" [list]="rows()" />'
			)
		).toStrictEqual([]);
	});

	it("gives nothing for bindings that set no input", () => {
		expect.assertions(1);

		expect(assignmentsIn('<input [value]="payload" [attr.a]="payload" [class.b]="payload" />')).toStrictEqual([]);
	});
});
