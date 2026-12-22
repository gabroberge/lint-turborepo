import { describe, expect, it } from "vitest";

import { componentSource } from "./component-source";

describe(componentSource, () => {
	it("writes the metadata into the decorator and the members into the class", () => {
		expect.assertions(1);

		expect(componentSource("template: ``", "private total = 0;")).toContain(
			'	selector: "app-panel",\n	template: ``\n})\nexport class Panel {\n	private total = 0;\n}'
		);
	});
});
