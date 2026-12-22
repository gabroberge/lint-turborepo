import type { CssSelector, TmplAstTextAttribute } from "@angular/compiler";
import { TmplAstElement, createCssSelectorFromNode } from "@angular/compiler";

import type { ImportableDirective } from "../../../workspace";
import type { DirectiveHost } from "../template/directive-hosts";
import { directiveMatcher } from "./directive-matcher";
import { isDirectiveAttribute } from "./is-directive-attribute";

/** A directive whose selector matches a host through one of its static attributes. */
export interface AttributeMatch {
	attribute: TmplAstTextAttribute;
	directive: ImportableDirective;
}

/**
 * The directives whose selector matches the host in full, as Angular
 * matches it, through a static attribute that can only be meant for a
 * directive: the matching alternative of the selector requires it. An
 * alternative that requires no such attribute is no match, as one that
 * matches the element name alone, a standard attribute or a bound one.
 */
export function attributeMatches(host: DirectiveHost, directives: readonly ImportableDirective[]): AttributeMatch[] {
	const matches = new Map<ImportableDirective, TmplAstTextAttribute>();

	directiveMatcher(directives).match(createCssSelectorFromNode(host), (alternative, directive) => {
		const attribute = directiveAttribute(host, alternative);

		if (attribute !== undefined && !matches.has(directive)) {
			matches.set(directive, attribute);
		}
	});

	return [...matches].map(([directive, attribute]) => ({ attribute, directive }));
}

/** The first static attribute of the host that the alternative of a selector requires and only a directive can be meant for. */
function directiveAttribute(host: DirectiveHost, alternative: CssSelector): TmplAstTextAttribute | undefined {
	const required = new Set(alternative.attrs.filter((_, index) => index % 2 === 0));
	const tagName = hostTagName(host);

	return host.attributes.find(
		(attribute) => required.has(attribute.name) && isDirectiveAttribute(tagName, attribute.name)
	);
}

function hostTagName(host: DirectiveHost): string {
	if (host instanceof TmplAstElement) {
		return host.name;
	}

	return "ng-template";
}
