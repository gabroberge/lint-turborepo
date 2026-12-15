import { turnCache } from "../cache";
import type { FileAnalysis } from "./file-analysis";
import { createFileAnalysis } from "./file-analysis";

const analyses = turnCache<string, FileAnalysis>();

/**
 * The analysis of `file` with `content`, shared by every Sheriff rule that lints this file in the same event-loop turn.
 *
 * A later turn analyzes the file again even with the same content: the files it imports may have changed meanwhile.
 */
export function analysisFor(file: string, content: string): FileAnalysis {
	const cached = analyses.get(file);

	if (cached?.content === content) {
		return cached;
	}

	const analysis = createFileAnalysis(file, content);

	analyses.set(file, analysis);

	return analysis;
}
