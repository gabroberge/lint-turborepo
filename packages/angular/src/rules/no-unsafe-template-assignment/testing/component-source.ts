import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with members typed `any` and
 * of other types, the `Card` component and the `When` directive of the
 * fixture as imports, and `metadata` as the other properties of its
 * decorator, such as ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { Component, signal } from "@angular/core";',
		"",
		'import { Card, When } from "./card";',
		"",
		"@Component({",
		"	imports: [Card, When],",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent {",
		"	readonly count = signal(0);",
		"	readonly rows = signal<any[]>([]);",
		'	label = "";',
		"	payload: any;",
		"	mystery: unknown;",
		"	numbers: number[] = [];",
		"}"
	);
}
