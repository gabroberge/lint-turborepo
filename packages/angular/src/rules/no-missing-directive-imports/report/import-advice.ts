import type { ImportableDirective } from "../../../workspace";

/**
 * What a component imports to apply the directives, as a diagnostic says
 * it: a standalone directive by its name, another by the NgModule that
 * exports it. Of several NgModules, one that another of the directives
 * needs already is enough; otherwise they are given as alternatives.
 */
export function importAdvice(directives: readonly ImportableDirective[]): string {
	const required = new Set<string>();

	for (const directive of directives) {
		if (directive.standalone) {
			required.add(directive.name);
		} else if (directive.ngModules.length === 1) {
			required.add(directive.ngModules[0] ?? "");
		}
	}

	const alternatives = new Set<string>();

	for (const { ngModules, standalone } of directives) {
		if (!standalone && ngModules.length > 1 && !ngModules.some((ngModule) => required.has(ngModule))) {
			alternatives.add(ngModules.map((ngModule) => `\`${ngModule}\``).join(" or "));
		}
	}

	const quoted = [...required].map((name) => `\`${name}\``);

	return [...quoted, ...alternatives].join(" and ");
}
