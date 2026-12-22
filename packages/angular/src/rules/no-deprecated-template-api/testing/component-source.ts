import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, with deprecated and current
 * members, the fixture's library and `NgIf` as imports, and `metadata` as
 * the other properties of its decorator, such as ``template: `…` ``.
 */
export function componentSource(metadata: string): string {
	return lines(
		'import { NgIf } from "@angular/common";',
		'import { Component, signal } from "@angular/core";',
		"",
		"import {",
		"	Account, Card, FormatPipe, Hosting, LabelPipe, LegacyFormatPipe, OldCard, OldPipe, OldTip, Show, Tip",
		'} from "./library";',
		"",
		"@Component({",
		"	imports: [Card, FormatPipe, Hosting, LabelPipe, LegacyFormatPipe, NgIf, OldCard, OldPipe, OldTip, Show, Tip],",
		'	selector: "app-root",',
		`	${metadata}`,
		"})",
		"export class AppComponent {",
		"	readonly account = new Account();",
		"	readonly count = 1;",
		'	readonly title = signal("Orders");',
		"	/** @deprecated Use `title` instead. */",
		'	readonly heading = signal("Orders");',
		"	/** @deprecated */",
		'	readonly legacy = "Orders";',
		"	/** @deprecated Use `save` instead. */",
		"	submit(): void {}",
		"	save(): void {}",
		"}"
	);
}
