import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with the directives of the
 * fixture and of `@angular/forms` and `@angular/router` in scope of its
 * imports, and `metadata` as the other properties of its decorator, such as
 * ``imports: [Tip], template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { Component } from "@angular/core";',
		'import { FormsModule, ReactiveFormsModule } from "@angular/forms";',
		'import { RouterLink } from "@angular/router";',
		"",
		'import { Card, Highlight, HintModule, Host, Tip, Tooltip } from "./directives";',
		"",
		"@Component({",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent {}"
	);
}
