import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with members of each kind of
 * type a condition may read, `AsyncPipe` and `NgIf` as imports, and
 * `metadata` as the other properties of its decorator, such as
 * ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { AsyncPipe, NgIf } from "@angular/common";',
		'import { Component, input, signal } from "@angular/core";',
		'import { of } from "rxjs";',
		"",
		"class User {",
		'	name = "";',
		"	admin: boolean | undefined;",
		"}",
		"",
		"@Component({",
		"	imports: [AsyncPipe, NgIf],",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent<T, U extends string | undefined> {",
		"	readonly open = signal(false);",
		"	readonly maybeOpen = input<boolean>();",
		"	readonly count = signal<number | undefined>(1);",
		"	readonly user$ = of(new User());",
		"	readonly count$ = of(1);",
		'	title = "";',
		"	total = 0;",
		"	name: string | null = null;",
		'	kind: "a" | "b" | undefined;',
		"	user: User | undefined;",
		"	owner = new User();",
		"	users: User[] = [];",
		"	userOrFalse: User | false = false;",
		"	textOrCount: string | number = 1;",
		"	nothing = null;",
		"	anything: any;",
		"	mystery: unknown;",
		"	generic!: T;",
		"	bounded!: U;",
		"	save(): void {}",
		"}"
	);
}
