import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with state of each kind a
 * template may read: signals, constants, mutable properties, inputs and a
 * store. `metadata` is the other properties of its decorator, such as
 * ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { AsyncPipe } from "@angular/common";',
		'import { Component, Input, input, signal } from "@angular/core";',
		'import { of } from "rxjs";',
		"",
		"class User {",
		'	name = "";',
		"	readonly id = 1;",
		"	tags: string[] = [];",
		"}",
		"",
		"enum Level { Low, High }",
		"",
		"class Store {",
		"	user = new User();",
		"	readonly count = signal(0);",
		"	get total(): number { return 0; }",
		"}",
		"",
		"@Component({",
		"	imports: [AsyncPipe],",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent {",
		'	readonly title = signal("Orders");',
		"	readonly user = signal(new User());",
		"	readonly size = input(0);",
		"	readonly user$ = of(new User());",
		"	readonly store = new Store();",
		"	readonly Level = Level;",
		"	readonly limit = 10;",
		"	readonly owner = new User();",
		"	readonly frozen: Readonly<User> = new User();",
		"	readonly options = { dense: true, nested: { open: false } };",
		"	readonly constants = { dense: true, nested: { open: false } } as const;",
		"	readonly items: User[] = [];",
		"	readonly fixed: readonly User[] = [];",
		"	count = 0;",
		"	current: User | undefined;",
		"	stream$ = of(1);",
		"	counter = signal(0);",
		"	format = (value: number): string => String(value);",
		'	@Input() label = "";',
		'	@Input({ alias: "kind" }) variant = "";',
		"	get total(): number { return this.count; }",
		'	describe(): string { return ""; }',
		"	save(): void {}",
		"}"
	);
}
