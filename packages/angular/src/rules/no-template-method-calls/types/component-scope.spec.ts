import type ts from "typescript";
import { describe, expect, it } from "vitest";

import { parsedCard } from "../testing/parsed-card";
import { componentScope } from "./component-scope";

describe(componentScope, { timeout: 30_000 }, () => {
	const { card, services } = parsedCard();
	const scope = componentScope(services, card);
	const text = (type: ts.Type | null): string | null => type && services.checker.typeToString(type);

	it("types the component class", () => {
		expect.assertions(1);

		expect(text(scope.componentType)).toBe("Card");
	});

	it("types native elements from the same program", () => {
		expect.assertions(1);

		expect(text(scope.elementType("input"))).toBe("HTMLInputElement");
	});
});
