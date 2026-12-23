import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with members of each kind a
 * template may shadow: properties, signals, queries of each kind, a
 * method, an accessor and members of a base class. `metadata` is the other
 * properties of its decorator, such as ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { AsyncPipe } from "@angular/common";',
		"import {",
		"	Component, ContentChild, ElementRef, ViewChild, contentChild, signal, viewChild, viewChildren",
		'} from "@angular/core";',
		'import { of } from "rxjs";',
		"",
		"class Base {",
		"	protected inherited = 1;",
		"}",
		"",
		"@Component({",
		"	imports: [AsyncPipe],",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent extends Base {",
		'	readonly title = signal("Orders");',
		'	readonly user = signal({ name: "" });',
		'	readonly user$ = of({ name: "" });',
		"	readonly items: { id: number; children: { id: number }[] }[] = [];",
		'	name = "";',
		"	item = 0;",
		'	status = "";',
		'	kind = "";',
		'	readonly dialog = viewChild<ElementRef<HTMLDialogElement>>("dialog");',
		'	readonly menuItem = viewChild.required<ElementRef<HTMLInputElement>>("menuItem");',
		'	readonly anchor = viewChild("target");',
		'	readonly native = viewChild("native", { read: ElementRef });',
		'	readonly panes = viewChildren("panes");',
		'	readonly slot = contentChild("slot");',
		'	@ViewChild("legacy") legacy?: ElementRef;',
		'	@ContentChild("projected") projected?: ElementRef;',
		'	readonly lookalike = AppComponent.viewChild("lookalike");',
		"	static viewChild(name: string): string { return name; }",
		"	#secret = 1;",
		"	get total(): number { return this.#secret; }",
		"	describe(): string { return this.name; }",
		"}"
	);
}
