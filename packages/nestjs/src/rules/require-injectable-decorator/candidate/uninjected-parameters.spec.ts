import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { uninjectedParameters } from "./uninjected-parameters";

/** The text of the uninjected parameters of each class of `code`, in source order. */
function uninjected(...code: string[]): string[][] {
	return visitCode<string[]>(lines(...code), "mailer.ts", (context, collect) => ({
		ClassDeclaration(node) {
			collect(uninjectedParameters(node).map((parameter) => context.sourceCode.getText(parameter)));
		}
	}));
}

describe(uninjectedParameters, () => {
	describe("when the class has no decorator and no decorated constructor parameter", () => {
		it("gives the parameters of the constructor", () => {
			expect.assertions(1);

			const found = uninjected(
				"class Mailer {",
				"	constructor(private readonly config: Config, retries = 3, ...rest: string[]) {}",
				"}"
			);

			expect(found).toStrictEqual([["private readonly config: Config", "retries = 3", "...rest: string[]"]]);
		});

		it("gives them beside decorated members", () => {
			expect.assertions(1);

			const found = uninjected(
				"class Mailer {",
				"	@Inject() clock!: Clock;",
				"	constructor(config: Config) {}",
				"	@OnEvent('sent') sent(@Payload() payload: unknown) {}",
				"}"
			);

			expect(found).toStrictEqual([["config: Config"]]);
		});
	});

	describe("when the class extends another", () => {
		it.each([
			[
				"a subclass that declares its own constructor",
				[
					"class Mailer extends Base {",
					"	constructor(config: Config) {",
					"		super(config);",
					"	}",
					"}"
				]
			],
			[
				"a subclass of what a call returns",
				[
					"class Mailer extends Mixin(Base) {",
					"	constructor(config: Config) {",
					"		super();",
					"	}",
					"}"
				]
			]
		])("gives nothing for %s", (_, code) => {
			expect.assertions(1);

			expect(uninjected(...code)).toStrictEqual([[]]);
		});
	});

	describe("when TypeScript emits the parameter types", () => {
		it.each([
			[
				"a class with a decorator",
				["@Injectable()", "class Mailer {", "	constructor(config: Config) {}", "}"]
			],
			["a class with any decorator", ["@Sealed", "class Mailer {", "	constructor(config: Config) {}", "}"]],
			[
				"a constructor whose parameters are all decorated",
				["class Mailer {", "	constructor(@Inject(A) a: A, @Inject(B) private readonly b: B) {}", "}"]
			],
			[
				"a constructor with one decorated parameter",
				["class Mailer {", "	constructor(config: Config, @Optional() clock: Clock) {}", "}"]
			]
		])("gives nothing for %s", (_, code) => {
			expect.assertions(1);

			expect(uninjected(...code)).toStrictEqual([[]]);
		});
	});

	describe("when the class has no constructor parameter", () => {
		it.each([
			["a class without a constructor", ["class Clock {", "	now() {}", "}"]],
			["a constructor without parameters", ["class Clock {", "	constructor() {}", "}"]]
		])("gives nothing for %s", (_, code) => {
			expect.assertions(1);

			expect(uninjected(...code)).toStrictEqual([[]]);
		});
	});
});
