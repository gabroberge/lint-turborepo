import { describe, expect, it } from "vitest";

import { templateApiUses } from "../template/template-api-uses";
import { componentSource } from "../testing/component-source";
import { templateContexts } from "../testing/template-contexts";
import { symbolDeprecation } from "./symbol-deprecation";

/** The deprecation of the first name `template` reads, written inline in the component of the fixture project. */
function deprecation(template: string): unknown {
	const [context] = templateContexts("component.ts", componentSource(`template: \`${template}\``));
	if (context === undefined) {
		return undefined;
	}

	const [read] = templateApiUses(context.nodes).reads;
	if (read === undefined) {
		return undefined;
	}

	const symbol = context.symbolOf(read);
	if (symbol === null) {
		return undefined;
	}

	return symbolDeprecation(context, symbol);
}

describe(symbolDeprecation, { timeout: 60_000 }, () => {
	it("gives the deprecation of what a symbol of the template stands for", () => {
		expect.assertions(1);

		expect(deprecation("{{ heading() }}")).toStrictEqual({ reason: "Use `title` instead." });
	});

	it("gives null for a symbol that stands for something current", () => {
		expect.assertions(1);

		expect(deprecation("{{ title() }}")).toBeNull();
	});

	it("gives null for a symbol that stands for nothing TypeScript declares", () => {
		expect.assertions(1);

		expect(deprecation("{{ $any(count).anything }}")).toBeNull();
	});
});
