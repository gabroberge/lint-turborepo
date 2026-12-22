import type { SourceCode } from "@oxlint/plugins";

import type { InjectionSite } from "../site/injection-site";

export interface SiteSummary {
	decorators: string[];
	target: string;
	type: string | null;
}

/** A plain-data view of an injection site, with the source text of its decorators and of its type. */
export function siteSummary(sourceCode: SourceCode, site: InjectionSite): SiteSummary {
	return {
		decorators: site.decorators.map((decorator) => sourceCode.getText(decorator)),
		target: site.target,
		type: typeText(sourceCode, site)
	};
}

function typeText(sourceCode: SourceCode, site: InjectionSite): string | null {
	if (site.type === null) {
		return null;
	}

	return sourceCode.getText(site.type);
}
