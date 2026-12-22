/**
 * Require a compiled testing module to be closed in the file that creates
 * it. A module that is never closed keeps what its providers opened, and its
 * shutdown hooks never run.
 *
 * A creation is `Test.createTestingModule(…).compile()`, `Test` bound to its
 * import from `@nestjs/testing`, or a call of a function or method named in
 * `createAliases`. Its result is followed through the variables that hold
 * it, wherever the file reads them, and through the application
 * `createNestApplication()` or `createNestMicroservice()` gives, since
 * closing the application closes the module. It is closed by `close()`, by a
 * method named in `closeAliases`, or as an argument of a function with one
 * of those names.
 *
 * Reported: a creation the file never closes, and one made in `beforeEach`
 * whose every close is in `afterAll`, which leaves all instances but the
 * last open.
 *
 * Nothing is reported once the module or its application leaves the reach of
 * the analysis: returned, passed to a function, stored in a property or a
 * destructured name, or used in any expression other than a member access.
 *
 * Deliberate limitations:
 * - The rule cannot tell a module that has nothing to close, such as one
 *   with value providers only.
 * - Whether a close runs is not checked, only that it is written.
 * - A builder held in a `let`, a parameter or a property is not recognized.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { lint } from "./lint";

const NEVER_CLOSED = "This testing module is never closed, so its providers keep their connections and timers.";

const ALIASES = {
	items: {
		type: "string"
	},
	type: "array",
	uniqueItems: true
};

export const requireTestingModuleCloseRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "warn",
	meta: {
		defaultOptions: [
			{
				closeAliases: [],
				createAliases: []
			}
		],
		docs: {
			description: "Require a compiled testing module to be closed in the file that creates it.",
			recommended: false
		},
		messages: {
			closedOnce:
				"This testing module is created before each test and closed only in `afterAll`, so every instance but the last stays open. Call `{{name}}.close()` in `afterEach`.",
			neverClosed: `${NEVER_CLOSED} Call \`{{name}}.close()\` in \`{{hook}}\`.`,
			neverClosedAfterUse: `${NEVER_CLOSED} Call \`{{name}}.close()\` once it is no longer used.`,
			neverKept: `${NEVER_CLOSED} Keep it in a variable and call \`close()\` on it.`
		},
		schema: [
			{
				additionalProperties: false,
				properties: {
					closeAliases: ALIASES,
					createAliases: ALIASES
				},
				type: "object"
			}
		],
		type: "suggestion"
	},
	name: "require-testing-module-close"
};
