import { describe, expect, it } from "vitest";

import { componentSource } from "./component-source";

describe(componentSource, () => {
	it("writes the metadata into the component decorator", () => {
		expect.assertions(1);

		expect(componentSource('templateUrl: "./a.html"')).toContain(
			'@Component({ imports: [NgIf], selector: "app-root", templateUrl: "./a.html" })\nexport class AppComponent {'
		);
	});
});
