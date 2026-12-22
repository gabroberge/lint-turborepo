import { DomElementSchemaRegistry } from "@angular/compiler";

/** Attributes that Angular, the markup or assistive technologies read, whatever the directives of the element. */
const MARKUP_ATTRIBUTES = new Set(["class", "i18n", "ngprojectas", "role", "style"]);

const MARKUP_PREFIXES = ["aria-", "data-", "i18n-"];

let registry: DomElementSchemaRegistry | undefined;

const known = new Map<string, Set<string>>();

/**
 * Whether a static attribute of an element can only be meant for a
 * directive: the DOM does not know it for the element, as Angular's DOM
 * schema tells, and it is none of the attributes that Angular, the markup
 * or assistive technologies read (`class`, `style`, `role`, `ngProjectAs`,
 * `i18n`, `i18n-*`, `data-*`, `aria-*`). HTML attribute names do not
 * depend on case.
 */
export function isDirectiveAttribute(tagName: string, name: string): boolean {
	const lowerCase = name.toLowerCase();

	if (MARKUP_ATTRIBUTES.has(lowerCase) || MARKUP_PREFIXES.some((prefix) => lowerCase.startsWith(prefix))) {
		return false;
	}

	return !knownAttributes(tagName).has(lowerCase);
}

/** The names of the attributes of an element that the DOM knows, in lower case, as Angular's DOM schema gives them. */
function knownAttributes(tagName: string): Set<string> {
	registry ??= new DomElementSchemaRegistry();

	let attributes = known.get(tagName);
	if (attributes === undefined) {
		attributes = new Set(registry.allKnownAttributesOfElement(tagName).map((name) => name.toLowerCase()));
		known.set(tagName, attributes);
	}

	return attributes;
}
