import { describe, expect, it } from "vitest";

import { bootstrapCode } from "./testing/bootstrap-code";
import { traceSummary } from "./testing/trace-summary";
import { traced } from "./testing/traced";
import { typedTraceValues } from "./testing/typed-trace-values";

const CASES: [name: string, code: string[]][] = [
	[
		"methods called under a condition and in both branches of a chain",
		bootstrapCode(
			"if (ready) {",
			"	app.enableCors();",
			"}",
			"if (hybrid) {",
			"	app.enableShutdownHooks();",
			"} else {",
			"	app.enableShutdownHooks();",
			"}",
			"await app.listen(3000);"
		)
	],
	[
		"a chain through methods that return the application",
		[
			"async function bootstrap() {",
			'	const app = (await value()).setGlobalPrefix("api").enableShutdownHooks();',
			"	await app.listen(3000);",
			"}"
		]
	],
	[
		"a method called after a possible exit",
		bootstrapCode("if (off) {", "	return;", "}", "app.enableShutdownHooks();")
	],
	[
		"a function of the file called under a condition",
		[
			"function setup(app) {",
			"	app.enableShutdownHooks();",
			"}",
			...bootstrapCode("if (ready) {", "	setup(app);", "}")
		]
	],
	[
		"a signal handler written in place",
		bootstrapCode('process.on("SIGTERM", () => {', "	void app.close();", "});", "await app.listen(3000);")
	],
	[
		"a signal handler registered twice by its name",
		bootstrapCode(
			"const stop = async () => {",
			"	await app.close();",
			"};",
			'process.once("SIGTERM", stop);',
			'process.once("SIGINT", stop);'
		)
	],
	[
		"a static method and a class of Nest packages",
		[
			'import { IoAdapter } from "@nestjs/platform-socket.io";',
			'import { SwaggerModule } from "@nestjs/swagger";',
			...bootstrapCode(
				'SwaggerModule.setup("docs", app, document);',
				"app.useWebSocketAdapter(new IoAdapter(app));"
			)
		]
	],
	["a method called in a logical expression", bootstrapCode("production && app.enableShutdownHooks();")],
	["an application that is returned", bootstrapCode("return app;")],
	["an application stored in a property", bootstrapCode("this.app = app;")],
	["an application passed to a method", bootstrapCode("tools.setup(app);")],
	["an application passed to an undeclared function", bootstrapCode("setup(app);")],
	["an application passed to a class of the project", bootstrapCode("new Gateway(app);")]
];

describe("the readers of a value trace", () => {
	describe("for the same code, read from the linted file and from a program", () => {
		it.each(CASES)("give the same trace for %s", (_, code) => {
			expect.assertions(1);

			expect(typedTraceValues(code, traceSummary)).toStrictEqual(traced(...code));
		});
	});
});
