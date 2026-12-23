import { describe, expect, it } from "vitest";

import type { ValueTrace } from "../model/value-trace";
import { bootstrapCode } from "../testing/bootstrap-code";
import type { TraceSummary } from "../testing/trace-summary";
import { traceSummary } from "../testing/trace-summary";
import { traceValues } from "../testing/trace-values";
import { traced } from "../testing/traced";
import { tracedValue } from "./traced-value";

const IMPORTED_TRACE: ValueTrace = {
	calls: [{ method: "enableShutdownHooks", node: null, reach: { kind: "always" }, result: () => IMPORTED_TRACE }],
	closures: [],
	escaped: false,
	handoffs: []
};

/** The summary of what each function `code` hands its value to does with it, or `null` when it cannot be read. */
function handedOff(...code: string[]): (TraceSummary | null)[] {
	return traceValues(
		code,
		(trace) =>
			trace.handoffs.map((handoff) => {
				const inside = handoff.read();
				if (inside === null) {
					return null;
				}

				return traceSummary(inside);
			}),
		(callee, index) => {
			if (callee.name === "configure" && index === 0) {
				return IMPORTED_TRACE;
			}

			return null;
		}
	).flat();
}

/** The key of each handoff of the trace of `code`. */
function handoffKeys(...code: string[]): string[] {
	return traceValues(code, (trace) => trace.handoffs.map((handoff) => handoff.key)).flat();
}

/** A summary with nothing in it but `parts`. */
function summary(parts: Partial<TraceSummary>): TraceSummary {
	return { calls: [], closures: [], escaped: false, handoffs: [], ...parts };
}

describe(tracedValue, () => {
	describe("when methods are called on the value", () => {
		it("gives each call with its reach, through the variable that holds the value", () => {
			expect.assertions(1);

			const found = traced(
				...bootstrapCode(
					"app.enableShutdownHooks();",
					"if (ready) {",
					"	app.enableCors();",
					"}",
					"await app.listen(3000);"
				)
			);

			expect(found).toStrictEqual([
				summary({ calls: ["enableShutdownHooks: always", "enableCors: conditional", "listen: always"] })
			]);
		});

		it("gives a method called on the creation itself", () => {
			expect.assertions(1);

			expect(traced("(await value()).listen(3000);")).toStrictEqual([summary({ calls: ["listen: always"] })]);
		});

		it("follows the value through a method that returns it", () => {
			expect.assertions(1);

			const found = traced(
				"async function bootstrap() {",
				'	const app = (await value()).setGlobalPrefix("api").enableShutdownHooks();',
				"	await app.listen(3000);",
				"}"
			);

			expect(found).toStrictEqual([
				summary({ calls: ["setGlobalPrefix: always", "enableShutdownHooks: always", "listen: always"] })
			]);
		});

		it("does not follow what another method returns", () => {
			expect.assertions(1);

			const found = traced(...bootstrapCode("const server = app.getHttpServer();", "server.close();"));

			expect(found).toStrictEqual([summary({ calls: ["getHttpServer: always"] })]);
		});

		it("traces what a call gives when its result is asked for", () => {
			expect.assertions(1);

			const found = traceValues(
				bootstrapCode("app.connectMicroservice(options).enableShutdownHooks();"),
				(trace) => trace.calls.map((call) => traceSummary(call.result()))
			);

			expect(found).toStrictEqual([[summary({ calls: ["enableShutdownHooks: always"] })]]);
		});
	});

	describe("when the value is handed to a function of the file", () => {
		it("gives a handoff and no escape", () => {
			expect.assertions(1);

			const found = traced("function setup(app) {}", ...bootstrapCode("if (ready) {", "	setup(app);", "}"));

			expect(found).toStrictEqual([summary({ handoffs: ["setup: conditional"] })]);
		});

		it("reads what the function does with its parameter, relative to the function", () => {
			expect.assertions(1);

			const found = handedOff(
				"const setup = (options, app) => {",
				"	if (options.off) { return; }",
				"	app.enableShutdownHooks();",
				"};",
				...bootstrapCode("if (ready) {", "	setup(options, app);", "}")
			);

			expect(found).toStrictEqual([summary({ calls: ["enableShutdownHooks: after-exit"] })]);
		});

		it("keys the handoff by the file and the position of the function", () => {
			expect.assertions(1);

			expect(
				handoffKeys("function first(app) {}", "function setup(app) {}", ...bootstrapCode("setup(app);"))
			).toStrictEqual(["main.ts:23"]);
		});

		it("escapes for a parameter that cannot stand for the value", () => {
			expect.assertions(1);

			const found = traced("function setup({ server }) {}", ...bootstrapCode("setup(app);"));

			expect(found).toStrictEqual([summary({ escaped: true })]);
		});
	});

	describe("when the value is handed to an imported function", () => {
		it("gives a handoff after those to functions of the file", () => {
			expect.assertions(1);

			const found = traced(
				'import { configure } from "./configure";',
				"function setup(app) {}",
				...bootstrapCode("configure(app);", "setup(app);")
			);

			expect(found).toStrictEqual([summary({ handoffs: ["setup: always", "configure: always"] })]);
		});

		it("keys the handoff by the import", () => {
			expect.assertions(1);

			const found = handoffKeys(
				'import { configure as setup } from "./configure";',
				...bootstrapCode("setup(app);")
			);

			expect(found).toStrictEqual(["./configure#configure"]);
		});

		it("reads the function with what the environment gives for it", () => {
			expect.assertions(1);

			const found = handedOff(
				'import { configure, unreadable } from "./configure";',
				...bootstrapCode("configure(app);", "unreadable(app);")
			);

			expect(found).toStrictEqual([summary({ calls: ["enableShutdownHooks: always"] }), null]);
		});
	});

	describe("when the value is handed to a Nest package", () => {
		it.each([
			[
				"a static method",
				'import { SwaggerModule } from "@nestjs/swagger";',
				'SwaggerModule.setup("docs", app, document);'
			],
			["a function", 'import { repl } from "@nestjs/core";', "repl(app);"],
			[
				"a class that is constructed",
				'import { IoAdapter } from "@nestjs/platform-socket.io";',
				"app.useWebSocketAdapter(new IoAdapter(app));"
			]
		])("neither hands it off nor lets it escape for %s", (_, declaration, statement) => {
			expect.assertions(2);

			const [found] = traced(declaration, ...bootstrapCode(statement));

			expect(found?.escaped).toBe(false);
			expect(found?.handoffs).toStrictEqual([]);
		});
	});

	describe("when the value leaves the reach of the analysis", () => {
		it.each([
			["a return", "return app;"],
			["a property", "this.app = app;"],
			["an object", "const context = { app };"],
			["an argument of a method", "tools.setup(app);"],
			["an argument of an undeclared function", "setup(app);"],
			["an argument of a class of the project", "new Gateway(app);"],
			["a variable that is assigned again", "let held = app;", "held = other;"],
			["a variable declared outside the function", "outer = app;"]
		])("escapes for %s", (_, ...body) => {
			expect.assertions(1);

			const [found] = traced("let outer;", ...bootstrapCode(...body));

			expect(found?.escaped).toBe(true);
		});

		it("escapes for a creation stored in a property", () => {
			expect.assertions(1);

			expect(traced("this.app = await value();")).toStrictEqual([summary({ escaped: true })]);
		});
	});

	describe("when a nested function uses the value", () => {
		it("gives a closure with its registrations and its own trace", () => {
			expect.assertions(1);

			const found = traced(
				...bootstrapCode(
					'process.on("SIGTERM", () => {',
					"	if (busy) { return; }",
					"	void app.close();",
					"});"
				)
			);

			expect(found).toStrictEqual([
				summary({
					closures: [
						{
							registrations: ["process.on(SIGTERM, ?): always"],
							trace: summary({ calls: ["close: after-exit"] })
						}
					]
				})
			]);
		});

		it("gives one closure for the uses of one function, registered by its name", () => {
			expect.assertions(1);

			const found = traced(
				...bootstrapCode(
					"const stop = async () => {",
					"	app.flushLogs();",
					"	await app.close();",
					"};",
					'process.once("SIGTERM", stop);',
					'process.once("SIGINT", stop);'
				)
			);

			expect(found).toStrictEqual([
				summary({
					closures: [
						{
							registrations: ["process.once(SIGTERM, ?): always", "process.once(SIGINT, ?): always"],
							trace: summary({ calls: ["flushLogs: always", "close: always"] })
						}
					]
				})
			]);
		});

		it("nests the closure of a function inside a closure", () => {
			expect.assertions(1);

			const found = traced(...bootstrapCode("later(() => {", "	later(() => app.close());", "});"));

			expect(found).toStrictEqual([
				summary({
					closures: [
						{
							registrations: ["later(?): always"],
							trace: summary({
								closures: [
									{
										registrations: ["later(?): always"],
										trace: summary({ calls: ["close: always"] })
									}
								]
							})
						}
					]
				})
			]);
		});
	});

	describe("when the value is not used", () => {
		it("gives an empty trace", () => {
			expect.assertions(1);

			expect(traced("await value();", ...bootstrapCode())).toStrictEqual([summary({}), summary({})]);
		});
	});
});
