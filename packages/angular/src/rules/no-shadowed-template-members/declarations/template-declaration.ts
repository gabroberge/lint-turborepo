import type { TemplateSpan } from "../../../workspace";

/** What declares a name in a template, as the messages name it. */
export type DeclarationKind =
	| "`@for` alias"
	| "`@for` item"
	| "`@if` alias"
	| "`@let` declaration"
	| "arrow function parameter"
	| "template reference"
	| "template variable";

export interface TemplateDeclaration {
	kind: DeclarationKind;
	name: string;
	/** Whether the declaration is the value of the component member it is named after: `@if (user(); as user)`. */
	ownValue: boolean;
	/** The scope that declares the name. */
	scope: TemplateScope;
	/** Where the file writes the declared name. */
	span: TemplateSpan;
}

/** The names that a template scope declares. Angular's scopes nest: each block and each `<ng-template>` opens one. */
export interface TemplateScope {
	declared: Map<string, DeclarationKind>;
	parent: TemplateScope | null;
	/** Whether a `@for` renders the scope once per item: the scope of its items, or one that it encloses. */
	repeated: boolean;
}
