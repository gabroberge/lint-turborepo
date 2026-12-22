import { describe, expect, it } from "vitest";

import { inlineContext } from "../testing/inline-context";
import { signalWrites } from "./signal-writes";

/** The writes of `template`, each as its call, its member and the text the component file writes at its span. */
function writes(template: string): [string, string | null, string][] {
	const { code, context } = inlineContext(template);

	return signalWrites(context).map((write) => [
		write.call,
		write.member,
		code.slice(write.span.start, write.span.end)
	]);
}

describe(signalWrites, { timeout: 60_000 }, () => {
	it.each([
		["a call of set", "{{ counter.set(1) }}", [["counter.set(…)", null, "counter.set(1)"]]],
		["a call of update", "{{ counter.update(inc) }}", [["counter.update(…)", null, "counter.update(inc)"]]],
		["a getter", "{{ label }}", [["reads.update(…)", "label", "label"]]],
		["a method", "{{ markTouched() }}", [["touched.set(…)", "markTouched", "markTouched()"]]],
		["a getter that follows a read", "{{ store.stale }}", [["total.set(…)", "stale", "store.stale"]]]
	])("gives %s", (_name, template, expected) => {
		expect.assertions(1);

		expect(writes(template)).toStrictEqual(expected);
	});

	it("gives the writes in the order the template writes them, calls before reads", () => {
		expect.assertions(1);

		expect(writes("{{ label }}{{ counter.set(1) }}").map(([call]) => call)).toStrictEqual([
			"counter.set(…)",
			"reads.update(…)"
		]);
	});

	it.each([
		["a signal read", "{{ counter() }}"],
		["a write in an event handler", '<button (click)="counter.set(0); markTouched()"></button>'],
		["a getter that writes in a callback", "{{ untrackedWrite }}"]
	])("gives nothing for %s", (_name, template) => {
		expect.assertions(1);

		expect(writes(template)).toStrictEqual([]);
	});
});
