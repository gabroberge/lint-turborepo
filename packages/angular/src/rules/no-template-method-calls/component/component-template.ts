import { staticProperties, staticString, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";
import { dirname, resolve } from "node:path";

import type { ExternalTemplate } from "./external-template";
import { externalTemplate } from "./external-template";
import type { InlineTemplate } from "./inline-template";
import { inlineTemplate } from "./inline-template";

export type ComponentTemplate = ExternalTemplate | InlineTemplate;

/**
 * The template of the component, from a static `template` string or the file
 * of a static `templateUrl`, resolved from the component file. Anything else,
 * or a missing file, gives `null`.
 */
export function componentTemplate(
	metadata: ESTree.ObjectExpression,
	sourceText: string,
	filename: string
): ComponentTemplate | null {
	for (const property of staticProperties(metadata)) {
		const value = unwrapExpression(property.value);
		const text = staticString(value);
		if (text === null) {
			continue;
		}

		if (property.key === "template") {
			return inlineTemplate(value, text, sourceText);
		}

		if (property.key === "templateUrl") {
			return externalTemplate(value, resolve(dirname(filename), text));
		}
	}

	return null;
}
