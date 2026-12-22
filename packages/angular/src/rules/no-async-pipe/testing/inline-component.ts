import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with `template` inline, in
 * backticks. Its `async` pipe is the one `imports` names: the `AsyncPipe`
 * or the `CommonModule` of `@angular/common`, or `LocalAsyncPipe`, a pipe
 * of the application with the same name.
 */
export function inlineComponent(imports: string, template: string): string {
	return lines(
		'import { AsyncPipe, CommonModule, UpperCasePipe } from "@angular/common";',
		'import { Component, signal } from "@angular/core";',
		'import { of } from "rxjs";',
		"",
		'import { LocalAsyncPipe } from "./pipes";',
		"",
		"@Component({",
		`	imports: [${imports}, UpperCasePipe],`,
		'	selector: "app-root",',
		`	template: \`${template}\``,
		"})",
		"export class AppComponent {",
		"	readonly order = Promise.resolve({ total: 1 });",
		'	readonly title = signal("Orders");',
		"	readonly totals$ = of([1, 2]);",
		"}"
	);
}
