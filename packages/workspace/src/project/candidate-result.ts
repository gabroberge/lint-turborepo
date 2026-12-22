import type { TsconfigProject } from "./tsconfig-project";

/**
 * What `read` gives for the program of the first of the `candidates` it
 * gives something for: `read` gives `null` for a program that does not hold
 * what is looked for. With `onlyWithNewFiles`, only the projects whose list
 * of files changed on disk are tried. `null` when no candidate gives a result.
 */
export function candidateResult<Program, Result>(
	candidates: readonly TsconfigProject<Program>[],
	onlyWithNewFiles: boolean,
	read: (program: Program) => Result | null
): Result | null {
	for (const project of candidates) {
		if (onlyWithNewFiles && !project.reloadRoots()) {
			continue;
		}

		const program = project.program();
		if (program === null) {
			continue;
		}

		const result = read(program);
		if (result !== null) {
			return result;
		}
	}

	return null;
}
