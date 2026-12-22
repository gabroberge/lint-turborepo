import type { Evidence } from "../evidence/evidence";
import type { UploadValidation } from "./upload-validation";

/** The validation of a source that shows the same thing about size and type. */
export function uniformValidation(evidence: Evidence): UploadValidation {
	return { size: evidence, type: evidence };
}
