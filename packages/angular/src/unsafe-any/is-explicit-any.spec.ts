import { describe, expect, it } from "vitest";

import { parseExpression } from "../testing/parse-expression";
import { isExplicitAny } from "./is-explicit-any";

describe(isExplicitAny, () => {
	it.each([
		["a cast", "$any(payload)"],
		["a property of a cast", "$any(payload).user"],
		["a safe property of a cast", "$any(payload)?.user"],
		["a key of a cast", "$any(payload)[key]"],
		["a safe key of a cast", "$any(payload)?.[key]"],
		["a member chain that starts at a cast", "$any(payload).user.name"],
		["the result of a call of a member of a cast", "$any(payload).format()"],
		["the result of a safe call of a member of a cast", "$any(payload).format?.()"],
		["a member of the result of a call on a cast", "$any(payload).format().name"],
		["a tagged template on a cast", "$any(payload).tag`text`"],
		["a cast that is not null asserted", "$any(payload)!.user"],
		["a parenthesized cast", "($any(payload)).user"]
	])("tells %s", (_name, source) => {
		expect.assertions(1);

		expect(isExplicitAny(parseExpression(source))).toBe(true);
	});

	it.each([
		["a member of the component", "payload.user"],
		["a plain name", "payload"],
		["a call", "format(payload)"],
		["a cast that is only an argument", "format($any(payload)).user"],
		["a cast that is only a key", "rows[$any(index)]"],
		["a member named $any", "payload.$any(x)"],
		["a literal", "1"]
	])("does not tell %s", (_name, source) => {
		expect.assertions(1);

		expect(isExplicitAny(parseExpression(source))).toBe(false);
	});
});
