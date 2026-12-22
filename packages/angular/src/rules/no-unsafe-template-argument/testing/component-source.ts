import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with members typed `any` and
 * methods of several signatures, the pipes of `@angular/common` and the
 * `Money` pipe and `Picker` component of the fixture as imports, and
 * `metadata` as the other properties of its decorator, such as
 * ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { CurrencyPipe, JsonPipe } from "@angular/common";',
		'import { Component, signal } from "@angular/core";',
		"",
		'import { Money, Picker } from "./picker";',
		"",
		"@Component({",
		"	imports: [CurrencyPipe, JsonPipe, Money, Picker],",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent {",
		'	readonly name = signal("");',
		"	readonly total = signal(0);",
		"	readonly rows = signal<any[]>([]);",
		"	id = 1;",
		'	label = "";',
		"	payload: any;",
		"	legacy: any;",
		"	maybe?: (id: number) => void;",
		"	select(id: number): void {}",
		"	log(value: unknown): void {}",
		"	anything(value: any): void {}",
		"	both(id: number, label: string): void {}",
		"	each(...ids: number[]): void {}",
		"	over(value: number): void;",
		"	over(value: string): void;",
		"	over(value: any): void {}",
		"	loose(value: number): void;",
		"	loose(value: unknown): void;",
		"	loose(value: any): void {}",
		"	generic<T>(value: T, id: number): T {",
		"		return value;",
		"	}",
		"}"
	);
}
