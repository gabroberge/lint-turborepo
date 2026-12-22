import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with `template` inline, in
 * backticks. It imports the pipes of `@angular/common` through its
 * `CommonModule`, and pipes of the application: standalone ones, and
 * `legacy` through an NgModule.
 */
export function inlineComponent(template: string): string {
	return lines(
		'import { CommonModule } from "@angular/common";',
		'import { Component, signal } from "@angular/core";',
		'import { of } from "rxjs";',
		"",
		'import { ExplicitPipe, LabelPipe, LegacyModule, PollPipe } from "./pipes";',
		"",
		"@Component({",
		"	imports: [CommonModule, ExplicitPipe, LabelPipe, LegacyModule, PollPipe],",
		'	selector: "app-root",',
		`	template: \`${template}\``,
		"})",
		"export class AppComponent {",
		"	readonly created = new Date(0);",
		"	readonly order = { total: 1 };",
		'	readonly title = signal("Orders");',
		"	readonly totals$ = of([1, 2]);",
		"}"
	);
}
