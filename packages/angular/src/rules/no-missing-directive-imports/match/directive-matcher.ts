import { CssSelector, SelectorMatcher } from "@angular/compiler";

import type { ImportableDirective } from "../../../workspace";

const matchers = new WeakMap<readonly ImportableDirective[], SelectorMatcher<ImportableDirective>>();

/**
 * Angular's selector matcher over the selectors of the directives, built
 * once for the same list. Each alternative of a selector is added on its
 * own, so that every alternative that matches is given: Angular's matcher
 * gives only the first of those added together.
 */
export function directiveMatcher(directives: readonly ImportableDirective[]): SelectorMatcher<ImportableDirective> {
	let matcher = matchers.get(directives);
	if (matcher === undefined) {
		matcher = new SelectorMatcher<ImportableDirective>();

		for (const directive of directives) {
			for (const alternative of CssSelector.parse(directive.selector)) {
				matcher.addSelectables([alternative], directive);
			}
		}

		matchers.set(directives, matcher);
	}

	return matcher;
}
