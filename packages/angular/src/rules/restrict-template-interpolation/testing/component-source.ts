import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with members of each kind of
 * type an interpolation may print, `AsyncPipe`, `JsonPipe` and `SlicePipe`
 * as imports, and `metadata` as the other properties of its decorator, such
 * as ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { AsyncPipe, JsonPipe, SlicePipe } from "@angular/common";',
		'import { Component, computed, signal } from "@angular/core";',
		'import { of } from "rxjs";',
		"",
		"class Address {",
		'	city = "";',
		"}",
		"",
		"class Label {",
		"	toString(): string {",
		'		return "label";',
		"	}",
		"}",
		"",
		"@Component({",
		"	imports: [AsyncPipe, JsonPipe, SlicePipe],",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent<T, U extends string | undefined> {",
		"	readonly address = signal(new Address());",
		"	readonly count = signal(1);",
		"	readonly dueDate = signal<string | undefined>(undefined);",
		"	readonly summary = computed(() => ({ total: 1 }));",
		"	readonly orders$ = of([new Address()]);",
		"	readonly count$ = of(1);",
		'	title = "";',
		"	total = 0;",
		"	open = false;",
		"	nothing = null;",
		"	maybeTitle: string | undefined;",
		"	owner = new Address();",
		"	maybeOwner: Address | undefined;",
		"	label = new Label();",
		"	created = new Date();",
		"	tags: string[] = [];",
		"	owners: Address[] = [];",
		"	pair: [string, number] = ['a', 1];",
		"	textOrOwner: string | Address = '';",
		"	anything: any;",
		"	mystery: unknown;",
		"	generic!: T;",
		"	bounded!: U;",
		"	pending = Promise.resolve(1);",
		"	format(): string {",
		'		return "";',
		"	}",
		"}"
	);
}
