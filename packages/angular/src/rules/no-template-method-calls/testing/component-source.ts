import { lines } from "@gabroberge/oxlint-testing";

const IMPORTS = [
	'import { NgIf } from "@angular/common";',
	'import { Component, computed, input, linkedSignal, model, resource, signal } from "@angular/core";',
	'import { toSignal } from "@angular/core/rxjs-interop";',
	'import type { FieldState, ReadonlyFieldTree } from "@angular/forms/signals";',
	'import { form } from "@angular/forms/signals";',
	'import { of } from "rxjs";',
	"",
	"interface Item {",
	"	id: number;",
	"	label(): string;",
	"}",
	"",
	"class User {",
	'	readonly name = signal("Ada");',
	"	greet(): string {",
	'		return "Hello";',
	"	}",
	"}",
	"",
	"class Store {",
	"	readonly items = signal<Item[]>([]);",
	"	count(): number {",
	"		return 0;",
	"	}",
	"}",
	""
];

const MEMBERS = [
	'	readonly title = signal("Orders");',
	"	readonly saving = signal(false);",
	'	readonly label = input("");',
	"	readonly code = input.required<string>();",
	"	readonly quantity = model(0);",
	"	readonly total = computed(() => 0);",
	"	readonly selected = linkedSignal(() => 0);",
	"	readonly ticks = toSignal(of(1));",
	"	readonly user = signal(new User());",
	"	readonly maybeUser = signal<User | undefined>(undefined);",
	"	readonly items = signal<Item[]>([]);",
	"	readonly orders = resource({ loader: async () => [] as Item[] });",
	"	readonly store = new Store();",
	'	readonly account = signal({ email: "" });',
	"	readonly accountForm = form(this.account);",
	"	readonly readonlyEmail: ReadonlyFieldTree<string> = this.accountForm.email;",
	"	emailState(): FieldState<string> {",
	"		return this.accountForm.email();",
	"	}",
	"	readonly order = { total: 1 };",
	"	readonly pick = (id: number): number => id;",
	"	formatTotal(order: { total: number }): string {",
	"		return String(order.total);",
	"	}",
	"	isValid(): boolean {",
	"		return true;",
	"	}",
	"	isActive(item: Item): boolean {",
	"		return item.id > 0;",
	"	}",
	"	save(): void {}",
	"	protected isHidden(): boolean {",
	"		return false;",
	"	}"
];

/**
 * A component file with typed signal, input, model, computed, resource,
 * store, form and method members, and `metadata` as its decorator's
 * metadata properties, such as ``template: `…` `` or `templateUrl: "…"`.
 */
export function componentSource(metadata: string): string {
	return lines(
		...IMPORTS,
		`@Component({ imports: [NgIf], selector: "app-root", ${metadata} })`,
		"export class AppComponent {",
		...MEMBERS,
		"}"
	);
}
