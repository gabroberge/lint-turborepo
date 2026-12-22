import { describe, expect, it } from "vitest";

import { componentSource } from "./component-source";

describe(componentSource, () => {
	it("writes the metadata into the decorator and the members into the class", () => {
		expect.assertions(1);

		expect(componentSource("template: ``", "total = 0;", "save(): void {}")).toContain(
			'	selector: "app-orders",\n	template: ``\n})\nexport class Orders {\n	total = 0;\n	save(): void {}\n}'
		);
	});
});
