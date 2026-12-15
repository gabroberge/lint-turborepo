import type { FileAnalysis } from "./file-analysis";
import { createFileAnalysis } from "./file-analysis";

let current: FileAnalysis | undefined = undefined;

/**
 * The analysis of `file` with `content`, shared by every Sheriff rule that lints this file.
 *
 * Linters run all rules on one file before moving to the next, so only the last file is kept.
 */
export function analysisFor(file: string, content: string): FileAnalysis {
	if (current?.file !== file || current.content !== content) {
		current = createFileAnalysis(file, content);
	}

	return current;
}
