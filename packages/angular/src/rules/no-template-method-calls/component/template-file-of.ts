import { staticProperties, staticString, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";
import { dirname, resolve } from "node:path";

/** The file a static `templateUrl` of `metadata` names, resolved from `componentFile`, or `null` without one. */
export function templateFileOf(metadata: ESTree.ObjectExpression, componentFile: string): string | null {
	for (const property of staticProperties(metadata)) {
		if (property.key !== "templateUrl") {
			continue;
		}

		const url = staticString(unwrapExpression(property.value));
		if (url !== null) {
			return resolve(dirname(componentFile), url);
		}
	}

	return null;
}
