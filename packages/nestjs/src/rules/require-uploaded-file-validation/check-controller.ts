import type { Context, ESTree } from "@oxlint/plugins";

import { controllerRoutes } from "../../controller-routes";
import type { Requirements } from "./check-upload";
import { checkUpload } from "./check-upload";
import { receptionLimit } from "./reception/reception-limit";
import { uploadedFiles } from "./upload/uploaded-files";
import type { ValidationNames } from "./upload/validation-names";

export function checkController(
	context: Context,
	node: ESTree.Class,
	names: ValidationNames,
	required: Requirements
): void {
	const { sourceCode } = context;

	for (const handler of controllerRoutes(sourceCode, node)?.handlers ?? []) {
		const uploads = uploadedFiles(sourceCode, handler.node, names);
		if (uploads.length === 0) {
			continue;
		}

		const reception = receptionLimit(sourceCode, node, handler.node);

		for (const upload of uploads) {
			checkUpload(context, upload, reception, required);
		}
	}
}
