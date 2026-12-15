import { existsSync } from "node:fs";
import { join } from "node:path";

/** The `oxlint` executable installed for the package in `packageRoot`, or at the root of its workspace. */
export function oxlintBin(packageRoot: string): string {
	const candidates = [
		join(packageRoot, "node_modules/.bin/oxlint"),
		join(packageRoot, "../../node_modules/.bin/oxlint")
	];
	const found = candidates.find((candidate) => existsSync(candidate));

	if (found === undefined) {
		throw new Error("oxlint is not installed");
	}

	return found;
}
