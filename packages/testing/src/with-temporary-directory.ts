import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

/**
 * Run `run` with a new directory inside `parent` that holds `files`, each
 * keyed by its path in the directory. The directory is removed afterwards,
 * even when `run` throws.
 */
export function withTemporaryDirectory<Result>(
	parent: string,
	files: Readonly<Record<string, string>>,
	run: (directory: string) => Result
): Result {
	const directory = mkdtempSync(join(parent, ".tmp-"));

	try {
		for (const [path, content] of Object.entries(files)) {
			const file = join(directory, path);

			mkdirSync(dirname(file), { recursive: true });
			writeFileSync(file, content);
		}

		return run(directory);
	} finally {
		rmSync(directory, { force: true, recursive: true });
	}
}
