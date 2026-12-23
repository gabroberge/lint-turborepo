import { lines, visitCode } from "@gabroberge/oxlint-testing";
import type { ESTree } from "@oxlint/plugins";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { applicationTrace } from "./application-trace";
import { factoryMethod } from "./estree/factory-method";
import type { ValueTrace } from "./model/value-trace";
import { projectMain } from "./testing/project-main";
import { reachText } from "./testing/reach-text";

const CODE = lines(
	'import { NestFactory } from "@nestjs/core";',
	'import { setup } from "./setup";',
	"async function bootstrap() {",
	"	const app = await NestFactory.create(AppModule);",
	"	if (process.env.PORT) {",
	"		app.enableShutdownHooks();",
	"		await app.listen(process.env.PORT);",
	"	}",
	"	setup(app);",
	"}"
);

/**
 * What `read` gives for the trace of each application `code` creates with
 * `NestFactory.create()`, the code being linted as `filename`.
 */
function applications<T>(
	code: string,
	filename: string,
	read: (trace: ValueTrace<ESTree.CallExpression>, anchored: (anchor: ESTree.Node) => ValueTrace) => T
): T[] {
	return visitCode<T>(code, filename, (context, collect) => {
		const creations: ESTree.CallExpression[] = [];

		return {
			CallExpression(node) {
				if (factoryMethod(context.sourceCode, node) === "create") {
					creations.push(node);
				}
			},
			"Program:exit"() {
				for (const creation of creations) {
					collect(
						read(applicationTrace(context, creation), (anchor) =>
							applicationTrace(context, creation, anchor)
						)
					);
				}
			}
		};
	});
}

/** The methods called on the application, each with its reach. */
function calls(trace: ValueTrace): string[] {
	return trace.calls.map((call) => `${call.method}: ${reachText(call.reach)}`);
}

describe(applicationTrace, { timeout: 60_000 }, () => {
	describe("when no anchor is given", () => {
		it("gives each reach relative to the creation of the application", () => {
			expect.assertions(1);

			expect(applications(CODE, "main.ts", calls)).toStrictEqual([
				["enableShutdownHooks: conditional", "listen: conditional"]
			]);
		});
	});

	describe("when a later call on the application is the anchor", () => {
		it("gives each reach relative to that call", () => {
			expect.assertions(1);

			const found = applications(CODE, "main.ts", (trace, anchored) => {
				const listen = trace.calls.find((call) => call.method === "listen");
				if (listen === undefined) {
					throw new Error("the code does not start the application");
				}

				return calls(anchored(listen.node));
			});

			expect(found).toStrictEqual([["enableShutdownHooks: always", "listen: always"]]);
		});
	});

	describe("when the application is passed to an imported function", () => {
		it("reads the function from the project of the linted file", () => {
			expect.assertions(1);

			const found = applications(readFileSync(projectMain, "utf8"), projectMain, (trace) =>
				trace.handoffs.map((handoff) => [handoff.name, handoff.read()?.calls.at(-1)?.method])
			);

			expect(found).toStrictEqual([[["setupHttpApplication", "enableShutdownHooks"]]]);
		});

		it("cannot read it for a file no project holds", () => {
			expect.assertions(1);

			const found = applications(CODE, "main.ts", (trace) =>
				trace.handoffs.map((handoff) => [handoff.name, handoff.read()])
			);

			expect(found).toStrictEqual([[["setup", null]]]);
		});
	});
});
