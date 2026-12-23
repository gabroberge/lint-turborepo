import { nonComputedMemberName } from "@gabroberge/oxlint-estree";
import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { hooksInsertion } from "./hooks-insertion";

/**
 * `code` once the text is inserted for its first call of `listen`, the
 * application being named `app`, or `null` when there is nowhere to insert.
 */
function inserted(...code: string[]): string | null {
	const text = lines(...code);
	const [insertion] = visitCode<ReturnType<typeof hooksInsertion>>(text, "main.ts", (context, collect) => ({
		CallExpression(node) {
			if (node.callee.type === "MemberExpression" && nonComputedMemberName(node.callee) === "listen") {
				collect(hooksInsertion(context.sourceCode, node, "app"));
			}
		}
	}));
	if (insertion === undefined || insertion === null) {
		return null;
	}

	return text.slice(0, insertion.position) + insertion.text + text.slice(insertion.position);
}

describe(hooksInsertion, () => {
	describe("when the call is in a statement of a block or of the file", () => {
		it("inserts the call on a line of its own, before an awaited statement and with its indentation", () => {
			expect.assertions(1);

			const found = inserted("async function bootstrap() {", "	await app.listen(3000);", "}");

			expect(found).toBe(
				lines(
					"async function bootstrap() {",
					"	app.enableShutdownHooks();",
					"	await app.listen(3000);",
					"}"
				)
			);
		});

		it.each([
			["a statement of the file", "app.listen(3000);"],
			["a variable declaration", "const server = await app.listen(3000);"],
			["a chained call", "app.listen(3000).then(report);"]
		])("inserts before %s", (_, statement) => {
			expect.assertions(1);

			expect(inserted(statement)).toBe(lines("app.enableShutdownHooks();", statement));
		});

		it("inserts before a return statement", () => {
			expect.assertions(1);

			const found = inserted("function start() {", "  return app.listen(3000);", "}");

			expect(found).toBe(
				lines("function start() {", "  app.enableShutdownHooks();", "  return app.listen(3000);", "}")
			);
		});
	});

	describe("when no statement of a block holds the call", () => {
		it.each([
			["the body of an arrow function", "const start = () => app.listen(3000);"],
			["an if without braces", "if (ready) app.listen(3000);"],
			["the condition of an if", "if (await app.listen(3000)) {}"]
		])("gives null for %s", (_, statement) => {
			expect.assertions(1);

			expect(inserted(statement)).toBeNull();
		});
	});
});
