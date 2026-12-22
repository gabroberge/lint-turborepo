import { readFileSync } from "node:fs";

import { fixtureContexts } from "../../../testing/fixture-contexts";
import type { TemplateContext } from "../../../workspace";
import { protectedMembersFixtureDir } from "./fixture-dir";

/**
 * The template context of the component `component` of the fixture
 * project's TypeScript file `name`, linted with `code`, by default its
 * content on disk.
 */
export function fixtureContext(
	name: string,
	component: string,
	code: string = readFileSync(`${protectedMembersFixtureDir}/${name}`, "utf8")
): TemplateContext {
	const context = fixtureContexts(protectedMembersFixtureDir, name, code).find(
		(candidate) => candidate.component === component
	);
	if (context === undefined) {
		throw new Error(`${name} of the fixture project declares no component ${component}`);
	}

	return context;
}
