import { describe, expect, it } from "vitest";

import { componentSource } from "./component-source";

describe(componentSource, () => {
	it("writes the metadata into the component decorator", () => {
		expect.assertions(1);

		expect(componentSource("imports: [Tip]")).toContain(
			'	selector: "app-root",\n	imports: [Tip]\n})\nexport class AppComponent {}'
		);
	});
});
