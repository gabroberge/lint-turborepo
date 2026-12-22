import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with members typed `any` and
 * members of the types that read from them, `NgForOf` as an import, and
 * `metadata` as the other properties of its decorator, such as
 * ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { NgForOf } from "@angular/common";',
		'import { Component, signal } from "@angular/core";',
		"",
		"class User {",
		'	name = "";',
		"}",
		"",
		"@Component({",
		"	imports: [NgForOf],",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent {",
		"	readonly rows = signal<any[]>([]);",
		"	readonly users = signal<User[]>([]);",
		"	readonly user = signal<User | undefined>(undefined);",
		"	labels: Record<string, string> = {};",
		"	owner = new User();",
		"	anyKey: any;",
		"	payload: any;",
		"	mystery: unknown;",
		"	anyList: any[] = [];",
		"	format(): string {",
		'		return "";',
		"	}",
		"}"
	);
}
