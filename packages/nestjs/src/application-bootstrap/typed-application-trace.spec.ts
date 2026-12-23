import { describe, expect, it } from "vitest";

import type { TraceSummary } from "./testing/trace-summary";
import { traceSummary } from "./testing/trace-summary";
import { typedFile } from "./testing/typed-file";
import { typedApplicationTrace } from "./typed-application-trace";
import { factoryCalls } from "./typescript/factory-calls";

/** The summary of the trace of each application `code` creates with `NestFactory`. */
function traces(...code: string[]): TraceSummary[] {
	const { reader } = typedFile('import { NestFactory } from "@nestjs/core";', "class AppModule {}", ...code);

	return factoryCalls(reader).map((found) => traceSummary(typedApplicationTrace(reader, found.call)));
}

describe(typedApplicationTrace, { timeout: 60_000 }, () => {
	describe("an application held by a constant", () => {
		it("gives the methods called on it, each reach being relative to its creation", () => {
			expect.assertions(1);

			const found = traces(
				"export async function main(enabled: boolean): Promise<void> {",
				"	const app = await NestFactory.create(AppModule);",
				"	if (enabled) {",
				"		app.enableShutdownHooks();",
				"	}",
				"	await app.listen(3000);",
				"}"
			);

			expect(found).toStrictEqual([
				{
					calls: ["enableShutdownHooks: conditional", "listen: always"],
					closures: [],
					escaped: false,
					handoffs: []
				}
			]);
		});
	});

	describe("an application the code returns", () => {
		it("escapes", () => {
			expect.assertions(1);

			const found = traces(
				"export function create(): unknown {",
				"	return NestFactory.create(AppModule);",
				"}"
			);

			expect(found).toStrictEqual([{ calls: [], closures: [], escaped: true, handoffs: [] }]);
		});
	});
});
