import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with members typed `any` and
 * callable members of other types, `NgForOf` as an import, and `metadata`
 * as the other properties of its decorator, such as ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { NgForOf } from "@angular/common";',
		'import { Component, inject, signal } from "@angular/core";',
		"",
		"class Api {",
		"	save(value: string): void {}",
		"}",
		"",
		"@Component({",
		"	imports: [NgForOf],",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent {",
		"	readonly total = signal(0);",
		"	readonly rows = signal<any[]>([]);",
		"	readonly api = new Api();",
		"	legacy: any;",
		"	anyList: any[] = [];",
		"	mystery: unknown;",
		"	callback!: Function;",
		"	format(value: number): string {",
		'		return "";',
		"	}",
		"}"
	);
}
