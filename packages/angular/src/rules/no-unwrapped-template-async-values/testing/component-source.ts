import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with members of each kind of
 * type a template may use as a value, the `Card` component of the fixture project, with an input typed
 * as an observable and one typed as a number, `AsyncPipe` as an import, and
 * `metadata` as the other properties of its decorator, such as
 * ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { AsyncPipe } from "@angular/common";',
		'import { Component, input, signal } from "@angular/core";',
		'import { Observable, Subject, of } from "rxjs";',
		'import { Card } from "./card";',
		"",
		"interface Order {",
		"	id: number;",
		"}",
		"",
		"@Component({",
		"	imports: [AsyncPipe, Card],",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent<T extends Observable<number>> {",
		"	readonly busy$ = of(false);",
		'	readonly title$ = of("title");',
		"	readonly orders$ = of<Order[]>([]);",
		"	readonly subject = new Subject<number>();",
		"	readonly saving: Promise<boolean> = Promise.resolve(true);",
		'	readonly thenable: PromiseLike<string> = Promise.resolve("");',
		"	readonly maybeOrders$: Observable<Order[]> | undefined;",
		"	readonly request = signal<Promise<number>>(Promise.resolve(1));",
		"	readonly mixed: Order[] | Observable<Order[]> = [];",
		"	readonly either: Observable<number> | Promise<number> = of(1);",
		'	readonly title = "";',
		"	readonly count = 0;",
		"	readonly orders: Order[] = [];",
		"	anything: any;",
		"	mystery: unknown;",
		"	generic!: T;",
		"	track(_value: unknown): void {}",
		"}"
	);
}
