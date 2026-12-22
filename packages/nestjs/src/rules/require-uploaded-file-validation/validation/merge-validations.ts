import { strongest } from "../evidence/strongest";
import type { UploadValidation } from "./upload-validation";

/** What several pipes or validators show together: for size and for type, the strongest evidence of any of them. */
export function mergeValidations(validations: readonly UploadValidation[]): UploadValidation {
	return {
		size: strongest(validations.map((validation) => validation.size)),
		type: strongest(validations.map((validation) => validation.type))
	};
}
