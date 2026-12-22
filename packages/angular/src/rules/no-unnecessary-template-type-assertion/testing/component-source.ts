import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with members of each kind of
 * type an assertion may be written on, and `metadata` as the other
 * properties of its decorator, such as ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { Component, input, signal } from "@angular/core";',
		"",
		"class User {",
		'	name = "";',
		"}",
		"",
		"@Component({",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent<T, U extends string | undefined, V extends string> {",
		'	readonly title = signal("Profile");',
		"	readonly user = signal<User | null>(null);",
		"	readonly maybeCount = input<number>();",
		"	draft: User | null = null;",
		"	owner = new User();",
		"	users: User[] = [];",
		'	label = "";',
		"	text: string | undefined;",
		"	anything: any;",
		"	mystery: unknown;",
		"	generic!: T;",
		"	bounded!: U;",
		"	nonNullable!: V;",
		"}"
	);
}
