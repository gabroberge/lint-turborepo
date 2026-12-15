import { asArray } from "@gabroberge/oxlint-estree";

import type { DependencyCheckContext, DependencyRulesConfig } from "../config";
import { noDependencyRuleForTag } from "../error";
import { matcherAccepts } from "./matcher-accepts";
import { wildcardToRegExp } from "./wildcard-to-reg-exp";

/**
 * Whether a module tagged `from` may import a module tagged `tos`, according to `depRules`.
 *
 * Every rule key matching `from` (with `*` wildcards) is consulted: the import is allowed as soon as one of its
 * matchers accepts one of the target tags. A tag that no rule key matches is a configuration error.
 */
export function isDependencyAllowed(
	from: string,
	tos: readonly string[],
	depRules: DependencyRulesConfig,
	context: DependencyCheckContext
): boolean {
	let hasRule = false;

	for (const [tag, value] of Object.entries(depRules)) {
		if (!wildcardToRegExp(tag).test(from)) {
			continue;
		}

		hasRule = true;

		for (const to of tos) {
			if (asArray(value).some((matcher) => matcherAccepts(matcher, from, to, context))) {
				return true;
			}
		}
	}

	if (!hasRule) {
		throw noDependencyRuleForTag(from);
	}

	return false;
}
