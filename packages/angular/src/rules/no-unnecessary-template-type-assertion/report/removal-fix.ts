import type { Context } from "@oxlint/plugins";

import type { TemplateSpan } from "../../../workspace";
import { removalRange } from "./removal-range";

type Fix = NonNullable<Parameters<Context["report"]>[0]["fix"]>;

/** The fix that removes the `!` that ends the span of an assertion, or `undefined` when the text holds none there. */
export function removalFix(text: string, span: TemplateSpan): Fix | undefined {
	const range = removalRange(text, span);
	if (range === null) {
		return undefined;
	}

	return (fixer) => fixer.removeRange(range);
}
