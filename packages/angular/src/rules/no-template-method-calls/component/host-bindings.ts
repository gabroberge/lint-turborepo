import { staticProperties, staticString, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import type { InlineTemplate } from "./inline-template";
import { inlineTemplate } from "./inline-template";

/**
 * The static expressions of the property bindings in a static `host` object,
 * such as `"[class.active]": "isActive()"`. Event bindings are skipped.
 */
export function hostBindings(metadata: ESTree.ObjectExpression, sourceText: string): InlineTemplate[] {
	const host = staticProperties(metadata).find(({ key }) => key === "host")?.value;
	if (host === undefined) {
		return [];
	}

	const object = unwrapExpression(host);
	if (object.type !== "ObjectExpression") {
		return [];
	}

	return staticProperties(object).flatMap((property) => {
		const value = unwrapExpression(property.value);
		const text = staticString(value);
		if (!property.key.startsWith("[") || text === null) {
			return [];
		}

		return [inlineTemplate(value, text, sourceText)];
	});
}
