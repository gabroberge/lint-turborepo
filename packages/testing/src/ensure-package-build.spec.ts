import { existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { ensurePackageBuild } from "./ensure-package-build";
import { withTemporaryDirectory } from "./with-temporary-directory";

const WRITES_DIST = "mkdir -p dist && echo built > dist/index.mjs";
const FAILS = "echo 'cannot build' >&2 && exit 1";

function manifest(build: string): string {
	return JSON.stringify({ name: "fixture", private: true, scripts: { build } });
}

describe(ensurePackageBuild, () => {
	describe("when dist is missing", () => {
		it("runs the build script of the package", () => {
			expect.assertions(1);

			const built = withTemporaryDirectory(tmpdir(), { "package.json": manifest(WRITES_DIST) }, (directory) => {
				ensurePackageBuild(directory);

				return readFileSync(join(directory, "dist/index.mjs"), "utf8");
			});

			expect(built).toBe("built\n");
		});

		it("throws with the output of a build that fails", () => {
			expect.assertions(1);

			const building = (): void => {
				withTemporaryDirectory(tmpdir(), { "package.json": manifest(FAILS) }, ensurePackageBuild);
			};

			expect(building).toThrow("cannot build");
		});
	});

	describe("when dist is there", () => {
		it("does not run the build script", () => {
			expect.assertions(1);

			const files = { "dist/index.mjs": "kept\n", "package.json": manifest("echo rebuilt > marker") };
			const rebuilt = withTemporaryDirectory(tmpdir(), files, (directory) => {
				ensurePackageBuild(directory);

				return existsSync(join(directory, "marker"));
			});

			expect(rebuilt).toBe(false);
		});
	});
});
