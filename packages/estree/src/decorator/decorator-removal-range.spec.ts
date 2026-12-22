import { lines, visitCode } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { decoratorRemovalRange } from "./decorator-removal-range";

/** `code` without the range found for its first decorator. */
function withoutDecorator(code: string): string {
	const [range] = visitCode<[number, number]>(code, "index.ts", (context, collect) => ({
		Decorator(node) {
			collect(decoratorRemovalRange(context.sourceCode.text, node));
		}
	}));
	if (range === undefined) {
		throw new Error("the code has no decorator");
	}

	return code.slice(0, range[0]) + code.slice(range[1]);
}

describe(decoratorRemovalRange, () => {
	describe("when the decorated node follows on the same line", () => {
		it("runs to the start of that node", () => {
			expect.assertions(1);

			const code = "class Users { constructor(@Inject(Clock) private readonly clock: Clock) {} }";

			expect(withoutDecorator(code)).toBe("class Users { constructor(private readonly clock: Clock) {} }");
		});

		it("runs to the next decorator", () => {
			expect.assertions(1);

			expect(withoutDecorator("@First() @Second() class Users {}")).toBe("@Second() class Users {}");
		});

		it("ends with the decorator when nothing separates them", () => {
			expect.assertions(1);

			expect(withoutDecorator("@First()class Users {}")).toBe("class Users {}");
		});
	});

	describe("when the decorated node follows on the next line", () => {
		it("takes the line break and the indentation", () => {
			expect.assertions(1);

			const code = lines("class Users {", "\t@Inject()", "\tclock!: Clock;", "}");

			expect(withoutDecorator(code)).toBe(lines("class Users {", "\tclock!: Clock;", "}"));
		});
	});

	describe("when a comment follows the decorator", () => {
		it("stops before the comment", () => {
			expect.assertions(1);

			expect(withoutDecorator("@First() /* kept */ class Users {}")).toBe("/* kept */ class Users {}");
		});
	});
});
