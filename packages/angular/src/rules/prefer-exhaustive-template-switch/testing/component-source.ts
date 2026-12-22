import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with members of each kind of
 * type a `@switch` may read, and `metadata` as the properties of its
 * decorator, such as ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { Component, input, signal } from "@angular/core";',
		"",
		'type Status = "idle" | "loading" | "done";',
		"",
		"enum Color {",
		'	Red = "red",',
		'	Green = "green",',
		'	Blue = "blue"',
		"}",
		"",
		"enum Level {",
		"	Low,",
		"	High",
		"}",
		"",
		"const enum Mode {",
		"	On,",
		"	Off",
		"}",
		"",
		"@Component({",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent<T> {",
		"	protected readonly Color = Color;",
		"	protected readonly Level = Level;",
		"	protected readonly Mode = Mode;",
		'	readonly status = signal<Status>("idle");',
		"	readonly maybeStatus = signal<Status | null>(null);",
		'	readonly kind: "a" | "b" | undefined;',
		"	readonly open = signal(false);",
		"	readonly color!: Color;",
		"	readonly level!: Level | undefined;",
		"	readonly mode!: Mode;",
		"	readonly flag: boolean | null = null;",
		"	readonly choice: 1 | 2 | 3 = 1;",
		"	readonly huge!: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;",
		'	readonly fallback: Status = "idle";',
		'	readonly other: "a" | "b" = "a";',
		"	readonly either!: Status | Color;",
		'	title: string = "";',
		"	total: number = 0;",
		"	readonly words: string[] = [];",
		"	anything: any;",
		"	mystery: unknown;",
		"	generic!: T;",
		"}"
	);
}
