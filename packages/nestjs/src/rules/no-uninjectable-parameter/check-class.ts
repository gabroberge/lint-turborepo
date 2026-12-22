import type { Context, ESTree } from "@oxlint/plugins";

import type { InjectionSite } from "../../injection-site";
import { injectionSites } from "../../injection-site";
import { isManagedClass } from "../../managed-class";
import { lintedProgram } from "../../workspace";
import type { InjectionCandidate } from "./candidate/injection-candidate";
import { injectionCandidate } from "./candidate/injection-candidate";
import { checkCandidate } from "./check-candidate";
import { metadataEmission } from "./metadata/metadata-emission";

export function checkClass(context: Context, node: ESTree.Class): void {
	if (!isManagedClass(node, context.sourceCode)) {
		return;
	}

	const candidates = injectionSites(node).flatMap((site) => candidatesOf(context, site));

	// The program of the project is asked for only once the class has a site to check.
	if (candidates.length === 0) {
		return;
	}

	const linted = lintedProgram(context);
	if (linted === null) {
		return;
	}

	if (metadataEmission(linted.program.getCompilerOptions()) !== "emitted") {
		return;
	}

	for (const candidate of candidates) {
		checkCandidate(context, linted, candidate);
	}
}

function candidatesOf(context: Context, site: InjectionSite): InjectionCandidate[] {
	const candidate = injectionCandidate(context.sourceCode, site);
	if (candidate === null) {
		return [];
	}

	return [candidate];
}
