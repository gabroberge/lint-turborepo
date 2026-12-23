import { visitCode } from "@gabroberge/oxlint-testing";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { importedFunctionTrace } from "./imported-function-trace";
import { projectMain } from "./testing/project-main";
import type { TraceSummary } from "./testing/trace-summary";
import { traceSummary } from "./testing/trace-summary";

const SETUP_TRACE: TraceSummary = {
	calls: [
		"useLogger: always",
		"use: always",
		"enableCors: always",
		"enableVersioning: always",
		"enableShutdownHooks: always"
	],
	closures: [],
	escaped: false,
	handoffs: ["setupDocumentation: conditional"]
};

/**
 * The summary of what the function called as `name()` in the entry file of
 * the fixture project does with its parameter at `index`, the file being
 * linted as `filename`. `null` when the function cannot be read.
 */
function importedTrace(name: string, index: number, filename = projectMain): (TraceSummary | null)[] {
	return visitCode<TraceSummary | null>(readFileSync(projectMain, "utf8"), filename, (context, collect) => ({
		CallExpression(node) {
			if (node.callee.type !== "Identifier" || node.callee.name !== name) {
				return;
			}

			const trace = importedFunctionTrace(context, node.callee, index);
			if (trace === null) {
				collect(null);

				return;
			}

			collect(traceSummary(trace));
		}
	}));
}

describe(importedFunctionTrace, { timeout: 60_000 }, () => {
	describe("when the name is imported from a file of the project of the linted file", () => {
		it("traces the parameter of the function, read from the program", () => {
			expect.assertions(1);

			expect(importedTrace("setupHttpApplication", 0)).toStrictEqual([SETUP_TRACE]);
		});

		it("gives null for a parameter the function does not have", () => {
			expect.assertions(1);

			expect(importedTrace("setupHttpApplication", 1)).toStrictEqual([null]);
		});
	});

	describe("when no project holds the linted file", () => {
		it("gives null", () => {
			expect.assertions(1);

			expect(importedTrace("setupHttpApplication", 0, "main.ts")).toStrictEqual([null]);
		});
	});
});
