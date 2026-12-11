import { arrayExpression, callExpression, identifier, spreadElement } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import { sortableRuns } from "./sortable-runs";

describe(sortableRuns, () => {
	it("keeps consecutive elements in one run and marks calls", () => {
		expect.assertions(1);

		const bravo = identifier("Bravo");
		const alpha = callExpression(identifier("provideAlpha"));

		expect(sortableRuns(arrayExpression([bravo, alpha]))).toStrictEqual([
			[
				{ element: bravo, isCall: false, key: "Bravo" },
				{ element: alpha, isCall: true, key: "provideAlpha" }
			]
		]);
	});

	it("starts a new run after an element that cannot move", () => {
		expect.assertions(1);

		const delta = identifier("Delta");
		const charlie = identifier("Charlie");
		const bravo = identifier("Bravo");
		const alpha = identifier("Alpha");
		const array = arrayExpression([delta, charlie, spreadElement(identifier("shared")), bravo, null, alpha]);

		expect(sortableRuns(array)).toStrictEqual([
			[
				{ element: delta, isCall: false, key: "Delta" },
				{ element: charlie, isCall: false, key: "Charlie" }
			]
		]);
	});
});
