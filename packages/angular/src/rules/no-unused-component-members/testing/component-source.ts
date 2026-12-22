import { lines } from "@gabroberge/oxlint-testing";

/**
 * The component file of the fixture project, declaring the component
 * `Panel` with `metadata` as the other properties of its decorator, such as
 * ``template: `…` ``, and `members` as the body of the class.
 */
export function componentSource(metadata: string, ...members: string[]): string {
	return lines(
		'import { afterNextRender, Component, effect, HostListener, input, OnInit, signal } from "@angular/core";',
		'import { interval } from "rxjs";',
		"",
		"@Component({",
		'	selector: "app-panel",',
		`	${metadata}`,
		"})",
		"export class Panel {",
		...members.map((member) => `	${member}`),
		"}"
	);
}
