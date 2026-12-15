import type { DependencyCheckContext, RuleMatcher } from "../config";
import { wildcardToRegExp } from "./wildcard-to-reg-exp";

/** Whether one `depRules` matcher lets the tag `from` depend on the tag `to`. `null` accepts nothing. */
export function matcherAccepts(
	matcher: RuleMatcher,
	from: string,
	to: string,
	context: DependencyCheckContext
): boolean {
	if (typeof matcher === "string") {
		return wildcardToRegExp(matcher).test(to);
	}

	if (typeof matcher === "function") {
		return matcher({ ...context, from, to });
	}

	return false;
}
