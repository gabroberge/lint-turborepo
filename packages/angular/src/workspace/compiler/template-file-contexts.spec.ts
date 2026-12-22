import { TmplAstElement } from "@angular/compiler";
import { describe, expect, it } from "vitest";

import { fixtureProgram } from "../testing/fixture-program";
import { workspaceFixture } from "../testing/workspace-fixture";
import type { TemplateContext } from "./template-context";
import { templateFileContexts } from "./template-file-contexts";

/** The contexts of a template file of the fixture's `app` directory; none when no component uses it. */
function contextsOf(file: string): TemplateContext[] {
	return templateFileContexts(fixtureProgram(), `${workspaceFixture}/app/${file}`) ?? [];
}

describe(templateFileContexts, { timeout: 60_000 }, () => {
	it("gives the context of the component that uses the template file", () => {
		expect.assertions(1);

		expect(contextsOf("card.html").map((context) => context.component)).toStrictEqual(["Card"]);
	});

	it("gives the context the nodes of the template", () => {
		expect.assertions(1);

		const [context] = contextsOf("card.html");

		expect(context?.nodes.filter((node) => node instanceof TmplAstElement)).toHaveLength(2);
	});

	it("gives one context per component that shares the template file", () => {
		expect.assertions(1);

		expect(contextsOf("shared.html").map((context) => context.component)).toStrictEqual(["First", "Second"]);
	});

	it("finds a template file in another directory than its component", () => {
		expect.assertions(1);

		expect(contextsOf("views/remote.html").map((context) => context.component)).toStrictEqual(["Remote"]);
	});

	it("gives nothing when no component of the program uses the file", () => {
		expect.assertions(1);

		expect(templateFileContexts(fixtureProgram(), `${workspaceFixture}/app/orphan.html`)).toBeNull();
	});
});
