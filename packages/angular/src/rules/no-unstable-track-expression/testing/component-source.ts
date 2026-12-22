import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with a list of items, a
 * function and a method that could be mistaken for a key, and `metadata` as
 * the other properties of its decorator, such as ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { Component, signal } from "@angular/core";',
		"",
		"class Item {",
		"	id = 0;",
		'	sku = "";',
		"	version = signal(1);",
		"}",
		"",
		"@Component({",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent<T> {",
		"	readonly items: Item[] = [];",
		"	readonly ids: Record<number, string> = {};",
		"	readonly fallback = { id: 0 };",
		"	readonly active = true;",
		"	readonly trackById = (_index: number, item: Item): number => item.id;",
		"	anything: any;",
		"	mystery: unknown;",
		"	generic!: T;",
		"	keyOf(item: Item): number {",
		"		return item.id;",
		"	}",
		"}"
	);
}
