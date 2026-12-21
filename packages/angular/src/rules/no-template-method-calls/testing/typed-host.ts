import type { TypedSource } from "@gabroberge/oxlint-testing";
import { lines, typedSource } from "@gabroberge/oxlint-testing";

import { fixtureDir } from "./fixture-dir";

/**
 * A typed source with Angular state, plain functions, and the `Host`
 * component that templates are typed against. Its top-level declarations:
 * `title`, `total`, `label`, `code`, `quantity`, `selected`, `accountForm`,
 * `email`, `format`, `ownFieldState`, `holder` and `Host`.
 */
export const hostSource: TypedSource = typedSource(
	lines(
		'import { computed, input, linkedSignal, model, signal } from "@angular/core";',
		'import { form } from "@angular/forms/signals";',
		"",
		"interface Item {",
		"	label(): string;",
		"}",
		"",
		"interface FieldState {",
		"	value: string;",
		"}",
		"",
		"class Store {",
		"	count(): number {",
		"		return 0;",
		"	}",
		"}",
		"",
		'export const title = signal("Orders");',
		"export const total = computed(() => 0);",
		'export const label = input("");',
		"export const code = input.required<string>();",
		"export const quantity = model(0);",
		"export const selected = linkedSignal(() => 0);",
		'export const accountForm = form(signal({ email: "" }));',
		"export const email = accountForm.email;",
		"export const format = (value: number): string => String(value);",
		"export const ownFieldState = (): FieldState => ({ value: '' });",
		"export const holder = { name: signal('Ada') };",
		"",
		"export class Host {",
		"	byId: Record<string, Item> = {};",
		"	items: Item[] = [];",
		"	maybe: Store | undefined;",
		"	pair: [Store, Item] = [new Store(), { label: () => '' }];",
		"	set = new Set<Item>();",
		"	store = new Store();",
		'	title = signal("Orders");',
		"	accountForm = form(signal({ email: '' }));",
		"	format(): string {",
		"		return '';",
		"	}",
		"	make(): Store {",
		"		return new Store();",
		"	}",
		"}"
	),
	`${fixtureDir}/typed-host.ts`
);
