import type { BoundTarget, DirectiveMeta } from "@angular/compiler";
import type ts from "typescript";

/** What a template expression is typed against. */
export interface TemplateScope {
	bound: BoundTarget<DirectiveMeta>;
	checker: ts.TypeChecker;
	componentType: ts.Type;
	/** The DOM type of a native element, by tag name, or `null` when unknown. */
	elementType: (tagName: string) => ts.Type | null;
}
