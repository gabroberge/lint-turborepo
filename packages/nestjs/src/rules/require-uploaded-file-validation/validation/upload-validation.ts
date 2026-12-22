import type { Evidence } from "../evidence/evidence";

/** What the file shows about the validations that reject an uploaded file once it is received. */
export interface UploadValidation {
	/** A size validator: `MaxFileSizeValidator`, or `addMaxSizeValidator()` on the builder. */
	size: Evidence;
	/** A type validator: `FileTypeValidator`, or `addFileTypeValidator()` on the builder. */
	type: Evidence;
}
