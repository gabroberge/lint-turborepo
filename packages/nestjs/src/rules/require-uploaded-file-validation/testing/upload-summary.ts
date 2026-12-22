import type { SourceCode } from "@oxlint/plugins";

import type { UploadedFile } from "../upload/uploaded-files";

export interface UploadSummary {
	node: string;
	size: string;
	type: string;
}

/** A plain-data view of an uploaded file, with the source text of its decorator. */
export function uploadSummary(sourceCode: SourceCode, upload: UploadedFile): UploadSummary {
	return { node: sourceCode.getText(upload.node), size: upload.validation.size, type: upload.validation.type };
}
