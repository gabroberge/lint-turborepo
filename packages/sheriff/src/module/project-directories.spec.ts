import { describe, expect, it } from "vitest";

import { projectDirectories } from "./project-directories";

describe(projectDirectories, () => {
	it("returns the top-level directory of each file, once", () => {
		expect.assertions(1);

		expect(projectDirectories("/root", ["/root/src/a/main.ts", "/root/src/b.ts", "/root/test/c.ts"])).toStrictEqual(
			["/root/src", "/root/test"]
		);
	});

	it("adds the whole root and stops at a file directly in it", () => {
		expect.assertions(1);

		expect(projectDirectories("/root", ["/root/src/main.ts", "/root/main.ts", "/root/test/c.ts"])).toStrictEqual([
			"/root/src",
			"/root"
		]);
	});

	it("rejects a file outside the root", () => {
		expect.assertions(1);

		expect(() => projectDirectories("/root", ["/other/main.ts"])).toThrow(
			"file /other/main.ts is outside of root directory: /root"
		);
	});
});
