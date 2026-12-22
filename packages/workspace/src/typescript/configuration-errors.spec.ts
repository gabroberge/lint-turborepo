import ts from "typescript";
import { describe, expect, it } from "vitest";

import { configurationErrors } from "./configuration-errors";

/** A diagnostic of a tsconfig file, as TypeScript reports one outside any file. */
function diagnostic(code: number, messageText: string, category = ts.DiagnosticCategory.Error): ts.Diagnostic {
	return { category, code, file: undefined, length: undefined, messageText, start: undefined };
}

describe(configurationErrors, () => {
	it("gives the message of each error", () => {
		expect.assertions(1);

		const diagnostics = [
			diagnostic(5023, "Unknown compiler option 'nope'."),
			diagnostic(5023, "Unknown compiler option 'alsoNope'.")
		];

		expect(configurationErrors(ts, diagnostics)).toStrictEqual([
			"Unknown compiler option 'nope'.",
			"Unknown compiler option 'alsoNope'."
		]);
	});

	it("gives the message of an error with details on one line", () => {
		expect.assertions(1);

		const chain: ts.Diagnostic = {
			...diagnostic(5083, ""),
			messageText: {
				category: ts.DiagnosticCategory.Error,
				code: 5083,
				messageText: "Cannot read file 'tsconfig.base.json'.",
				next: [{ category: ts.DiagnosticCategory.Error, code: 6053, messageText: "File not found." }]
			}
		};

		expect(configurationErrors(ts, [chain]).join("\n")).toMatch(
			/^Cannot read file 'tsconfig\.base\.json'\. +File not found\.$/u
		);
	});

	it.each([
		["a tsconfig file that lists no file", 18_002],
		["a tsconfig file that includes no file", 18_003]
	])("leaves the error of %s", (_name, code) => {
		expect.assertions(1);

		expect(configurationErrors(ts, [diagnostic(code, "No inputs were found.")])).toStrictEqual([]);
	});

	it.each([
		["a warning", ts.DiagnosticCategory.Warning],
		["a suggestion", ts.DiagnosticCategory.Suggestion],
		["a message", ts.DiagnosticCategory.Message]
	])("leaves %s", (_name, category) => {
		expect.assertions(1);

		expect(configurationErrors(ts, [diagnostic(5023, "Unknown compiler option 'nope'.", category)])).toStrictEqual(
			[]
		);
	});
});
