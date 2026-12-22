import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with members of each kind of
 * type a `+` may add or concatenate, and `metadata` as the other properties
 * of its decorator, such as ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { Component, computed, signal } from "@angular/core";',
		"",
		"class Order {",
		"	id = 1;",
		"}",
		"",
		"class Label {",
		"	toString(): string {",
		'		return "label";',
		"	}",
		"}",
		"",
		"@Component({",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent<T> {",
		"	readonly order = signal(new Order());",
		"	readonly count = signal(1);",
		"	readonly dueDate = signal<string | undefined>(undefined);",
		"	readonly page = computed(() => 1);",
		'	title = "";',
		'	subtitle = "";',
		"	price = 0;",
		"	tax = 0;",
		"	big = 1n;",
		"	open = false;",
		"	maybeTitle: string | undefined;",
		"	maybeNumber: number | undefined;",
		"	nothing = null;",
		"	owner = new Order();",
		"	label = new Label();",
		"	created = new Date();",
		"	tags: string[] = [];",
		"	owners: Order[] = [];",
		"	payload: any;",
		"	mystery: unknown;",
		"	generic!: T;",
		"	total = 0;",
		"	step = 1;",
		"	format(): string {",
		'		return "";',
		"	}",
		"}"
	);
}
