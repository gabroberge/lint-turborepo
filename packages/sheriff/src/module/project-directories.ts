import { dirname, sep } from "node:path";

/**
 * The directories Sheriff searches for barrel modules: the top-level directory of each file, or the whole root as
 * soon as one file sits directly in it.
 */
export function projectDirectories(rootDirectory: string, files: readonly string[]): string[] {
	const directories = new Set<string>();
	const rootDepth = rootDirectory.split(sep).length;

	for (const file of files) {
		if (!file.startsWith(rootDirectory)) {
			throw new Error(`file ${file} is outside of root directory: ${rootDirectory}`);
		}

		if (dirname(file) === rootDirectory) {
			directories.add(rootDirectory);
			break;
		}

		directories.add(
			file
				.split(sep)
				.slice(0, rootDepth + 1)
				.join(sep)
		);
	}

	return [...directories];
}
