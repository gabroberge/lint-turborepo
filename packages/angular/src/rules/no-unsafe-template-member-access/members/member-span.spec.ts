import { describe, expect, it } from "vitest";

import { parseExpression } from "../../../testing/parse-expression";
import type { MemberRead } from "../template/member-read";
import { memberSpan } from "./member-span";

/** The span that `memberSpan` gives the read `source`, as the text it covers in `{{ source }}`. */
function coveredBy(source: string): string {
	const { end, start } = memberSpan(parseExpression(source) as MemberRead);
	const text = `{{ ${source} }}`;

	return text.slice(start, end);
}

describe(memberSpan, () => {
	it.each([
		["a property read", "payload.user", "user"],
		["a safe property read", "payload?.user", "user"],
		["a keyed read", "payload[key]", "[key]"],
		["a safe keyed read", "payload?.[key]", "?.[key]"]
	])("covers the name of %s, or the brackets of a key", (_name, source, covered) => {
		expect.assertions(1);

		expect(coveredBy(source)).toBe(covered);
	});
});
