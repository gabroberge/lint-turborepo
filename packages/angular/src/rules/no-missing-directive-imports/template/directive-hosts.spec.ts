import { TmplAstElement, parseTemplate } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { directiveHosts } from "./directive-hosts";

/** The tag names of the hosts of `template`. */
function hostNames(template: string): (string | null)[] {
	return directiveHosts(parseTemplate(template, "component.html").nodes).map((host) => {
		if (host instanceof TmplAstElement) {
			return host.name;
		}

		return host.tagName;
	});
}

describe(directiveHosts, () => {
	it("gives the elements, nested ones and those of blocks included, in the order they are written", () => {
		expect.assertions(1);

		expect(hostNames("<div><p></p></div> @if (a) { <span></span> }")).toStrictEqual(["div", "p", "span"]);
	});

	it("gives an ng-template", () => {
		expect.assertions(1);

		expect(hostNames("<ng-template appTip><p></p></ng-template>")).toStrictEqual(["ng-template", "p"]);
	});

	it("gives the element of a structural directive, not its template", () => {
		expect.assertions(1);

		expect(hostNames('<p *ngIf="a"></p>')).toStrictEqual(["p"]);
	});
});
