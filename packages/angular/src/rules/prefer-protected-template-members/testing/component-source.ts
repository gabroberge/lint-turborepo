import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, declaring `Orders` with
 * `metadata` as the other properties of its decorator, such as
 * ``template: `…` ``, and `members` as the body of the class.
 */
export function componentSource(metadata: string, ...members: string[]): string {
	return lines(
		'import { Component, computed, input, model, output, signal, viewChild } from "@angular/core";',
		'import { outputFromObservable } from "@angular/core/rxjs-interop";',
		'import { of } from "rxjs";',
		"",
		"@Component({",
		'	selector: "app-orders",',
		`	${metadata}`,
		"})",
		"export class Orders {",
		...members.map((member) => `	${member}`),
		"}"
	);
}
