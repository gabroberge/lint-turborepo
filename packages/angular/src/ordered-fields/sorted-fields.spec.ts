import { identifier, propertyDefinition } from "@gabroberge/oxlint-testing";
import { describe, expect, it } from "vitest";

import type { SortableField } from "./field-groups";
import { sortedFields } from "./sorted-fields";

function field(name: string): SortableField {
	return { name, node: propertyDefinition(identifier(name)) };
}

describe(sortedFields, () => {
	it("sorts by name in English collation, whatever the case", () => {
		expect.assertions(1);

		const router = field("Router");
		const api = field("api");
		const dialog = field("dialog");

		expect(sortedFields([router, api, dialog])).toStrictEqual([api, dialog, router]);
	});

	it("leaves the group as it is", () => {
		expect.assertions(1);

		const group = [field("router"), field("api")];
		sortedFields(group);

		expect(group.map((sortable) => sortable.name)).toStrictEqual(["router", "api"]);
	});
});
