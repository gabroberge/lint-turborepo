import type { TmplAstElement } from "@angular/compiler";
import { CssSelector, TmplAstTemplate } from "@angular/compiler";

import type { TemplateSpan } from "../../../workspace";
import { parseSpan } from "../../../workspace";

type Host = TmplAstElement | TmplAstTemplate;

/**
 * Where a host names the directive that matches it by `selector`: the first
 * of its attributes that the selector matches, or else its tag name, as for
 * a component matched by its element.
 */
export function directiveSpan(host: Host, selector: string | null): TemplateSpan {
	const names = selectorAttributes(selector ?? "");
	const attribute = attributesOf(host).find((candidate) => names.has(candidate.name));

	if (attribute?.keySpan !== undefined) {
		return parseSpan(attribute.keySpan);
	}

	return tagSpan(host);
}

/** The attributes and bindings a host writes, those of a structural directive included. */
function attributesOf(host: Host): (Host["attributes"] | Host["inputs"] | Host["outputs"])[number][] {
	if (host instanceof TmplAstTemplate) {
		return [...host.templateAttrs, ...host.attributes, ...host.inputs, ...host.outputs];
	}

	return [...host.attributes, ...host.inputs, ...host.outputs];
}

/** The attribute names that the directive selector matches, such as `appTip` for `[appTip], button[appTip]`. */
function selectorAttributes(selector: string): Set<string> {
	return new Set(CssSelector.parse(selector).flatMap((css) => css.attrs.filter((_, index) => index % 2 === 0)));
}

function tagName(host: Host): string {
	if (host instanceof TmplAstTemplate) {
		return host.tagName ?? "";
	}

	return host.name;
}

/** Where a host writes its tag name, after the `<` of its start tag. */
function tagSpan(host: Host): TemplateSpan {
	const start = host.startSourceSpan.start.offset + 1;

	return { end: start + tagName(host).length, start };
}
