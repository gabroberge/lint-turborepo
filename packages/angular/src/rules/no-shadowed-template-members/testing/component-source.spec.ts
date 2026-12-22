import { describe, expect, it } from "vitest";

import { componentSource } from "./component-source";

describe(componentSource, () => {
	it("writes the metadata into the component decorator", () => {
		expect.assertions(1);

		expect(componentSource('templateUrl: "./a.html"')).toContain(
			'	selector: "app-root",\n	templateUrl: "./a.html"\n})\nexport class AppComponent extends Base {'
		);
	});
});
