import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { InjectionSite, TokenSource } from "../../../injection-site";
import { tokenSource, typeOnlyReference } from "../../../injection-site";
import type { AnnotationForm } from "../annotation/annotation-form";
import { annotationForm } from "../annotation/annotation-form";

export interface InjectionCandidate {
	annotation: AnnotationForm;
	/** The parameter or the property. */
	node: ESTree.Node;
	source: Exclude<TokenSource, "decorator">;
}

/**
 * The site as one Nest injects by its emitted type, with the form of its
 * annotation. `null` when the file alone shows there is nothing to check: a
 * decorator names the token, the site is a property without `@Inject()`, a
 * rest parameter, or its type is a type-only import, which
 * `no-type-only-injection` reports.
 */
export function injectionCandidate(sourceCode: SourceCode, site: InjectionSite): InjectionCandidate | null {
	const source = tokenSource(sourceCode, site.decorators);
	if (source === "decorator" || site.node.type === "RestElement") {
		return null;
	}

	// Nest injects a property only when it is decorated.
	if (source === "type" && site.target === "property") {
		return null;
	}

	const annotation = annotationForm(site.type);
	if (annotation.kind === "reference" && typeOnlyReference(sourceCode, annotation.reference) !== null) {
		return null;
	}

	return { annotation, node: site.node, source };
}
