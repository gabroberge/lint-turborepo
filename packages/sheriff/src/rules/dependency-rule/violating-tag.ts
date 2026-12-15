import type { DependencyCheckContext, DependencyRulesConfig } from "../../config";
import { isDependencyAllowed } from "../../dependency";

/** The first tag of the importing module that may not depend on the imported module's tags, or `undefined`. */
export function violatingTag(
	fromTags: readonly string[],
	toTags: readonly string[],
	depRules: DependencyRulesConfig,
	context: DependencyCheckContext
): string | undefined {
	return fromTags.find((fromTag) => !isDependencyAllowed(fromTag, toTags, depRules, context));
}
