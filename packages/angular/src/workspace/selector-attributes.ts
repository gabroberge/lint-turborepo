import { CssSelector } from "@angular/compiler";

/**
 * The attribute names that a directive selector requires in any of its
 * alternatives, such as `appTip` for `[appTip], button[appTip]`. Those of
 * its `:not()` parts are left out.
 */
export function selectorAttributes(selector: string): Set<string> {
	return new Set(CssSelector.parse(selector).flatMap((css) => css.attrs.filter((_, index) => index % 2 === 0)));
}
