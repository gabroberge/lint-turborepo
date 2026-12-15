import { mkdirSync, symlinkSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type { FileTree } from "./file-tree";
import { createFileTree } from "./file-tree";
import { lines } from "./lines";
import { oxlintBin } from "./oxlint-bin";
import { runOxlint } from "./run-oxlint";

const workspaceOxlint = oxlintBin(fileURLToPath(new URL("../", import.meta.url)));

interface Diagnostic {
	code: string;
	message: string;
}

/** The codes and messages of Oxlint's JSON output. */
function diagnosticsOf(stdout: string): Diagnostic[] {
	const { diagnostics } = JSON.parse(stdout) as { diagnostics: Diagnostic[] };

	return diagnostics.map(({ code, message }) => ({ code, message }));
}

describe(runOxlint, () => {
	let tree: FileTree;

	beforeEach(() => {
		tree = createFileTree({
			"plugin/dist/index.mjs": lines(
				"export default {",
				"\tmeta: { name: 'probe' },",
				"\trules: {",
				"\t\tflag: { create: (context) => ({ Program: (node) => context.report({ message: 'flagged', node }) }) }",
				"\t}",
				"};"
			),
			"project/main.ts": "debugger;\n"
		});
		mkdirSync(tree.path("plugin/node_modules/.bin"), { recursive: true });
		symlinkSync(workspaceOxlint, tree.path("plugin/node_modules/.bin/oxlint"));
	});

	afterEach(() => {
		tree.remove();
	});

	it("runs the rules of the package's plugin", () => {
		expect.assertions(2);

		const run = runOxlint(tree.path("plugin"), {
			args: ["-f", "json", "main.ts"],
			directory: tree.path("project"),
			rules: { "probe/flag": "error" }
		});

		expect(run.status).toBe(1);
		expect(diagnosticsOf(run.stdout)).toStrictEqual([{ code: "probe(flag)", message: "flagged" }]);
	});

	it("leaves Oxlint's own rules off", () => {
		expect.assertions(2);

		const run = runOxlint(tree.path("plugin"), {
			args: ["-f", "json", "main.ts"],
			directory: tree.path("project"),
			rules: {}
		});

		expect(run.status).toBe(0);
		expect(diagnosticsOf(run.stdout)).toStrictEqual([]);
	});
});
