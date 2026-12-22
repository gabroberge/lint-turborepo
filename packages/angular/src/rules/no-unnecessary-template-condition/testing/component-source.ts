import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with members of each kind of
 * type a condition, a comparison or a default may read, `AsyncPipe` and
 * `NgIf` as imports, and `metadata` as the other properties of its
 * decorator, such as ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { AsyncPipe, NgIf } from "@angular/common";',
		'import { Component, signal } from "@angular/core";',
		'import { of } from "rxjs";',
		"",
		"class User {",
		'	name = "";',
		"	nickname: string | null = null;",
		"}",
		"",
		"@Component({",
		"	imports: [AsyncPipe, NgIf],",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent<T> {",
		"	readonly legacyMode = false;",
		"	readonly open = signal(false);",
		"	readonly user = signal<User | null>(null);",
		"	readonly form = signal(new User());",
		'	readonly status = signal<"idle" | "busy">("idle");',
		"	readonly user$ = of(new User());",
		"	settings = new User();",
		"	draft: User | null = null;",
		"	maybe: User | undefined;",
		'	mode: "view" | "edit" = "view";',
		"	visible = true;",
		"	count = 0;",
		'	label = "";',
		"	total: number | undefined;",
		"	nothing = null;",
		"	missing = undefined;",
		"	items: User[] = [];",
		"	anything: any;",
		"	mystery: unknown;",
		"	generic!: T;",
		"	format = (value: number): string => String(value);",
		"	maybeFormat: ((value: number) => string) | undefined;",
		"	save(): void {}",
		"}"
	);
}
