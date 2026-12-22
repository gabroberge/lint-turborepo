import type { Context } from "@oxlint/plugins";

import type { Evidence } from "./evidence/evidence";
import type { SizeLimit } from "./size/missing-size-protection";
import { missingSizeProtection } from "./size/missing-size-protection";
import type { UploadedFile } from "./upload/uploaded-files";

export interface Requirements {
	requireTypeValidation: boolean;
	sizeLimit: SizeLimit;
}

export function checkUpload(context: Context, upload: UploadedFile, reception: Evidence, required: Requirements): void {
	const missingSize = missingSizeProtection(upload.validation.size, reception, required.sizeLimit);
	if (missingSize !== null) {
		context.report({ messageId: missingSize, node: upload.node });
	}

	if (required.requireTypeValidation && upload.validation.type === "absent") {
		context.report({ messageId: "noTypeValidation", node: upload.node });
	}
}
