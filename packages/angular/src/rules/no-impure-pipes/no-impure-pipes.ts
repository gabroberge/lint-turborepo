/**
 * Report the impure pipes a component's template applies. Angular runs an
 * impure pipe on every change detection, whether or not its input changed.
 *
 * Whether a pipe is impure is read from its Angular metadata, not from its
 * name: the `pure` flag of its `@Pipe` decorator for a pipe of the project,
 * and of its compiled definition for a pipe of a dependency, such as
 * `json` of `@angular/common`. The rule lints a component's `.ts` file for
 * its inline template, and an `.html` file for each component that names it
 * in `templateUrl`.
 *
 * The `AsyncPipe` of `@angular/common` is impure and is not reported:
 * `no-async-pipe` judges it, as a recommendation. It is told by the class
 * Angular resolves the name to, so an impure pipe of the application named
 * `async` is reported.
 *
 * Deliberate limitations:
 * - A name Angular resolves to no pipe is not reported: the compiler
 *   already rejects it.
 * - A pipe of a dependency is not reported when its purity cannot be read:
 *   its package compiles it in no script its `package.json` leads to, or two
 *   of its pipe classes share a name with different purities.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportImpurePipes } from "./report/report-impure-pipes";

export const noImpurePipesRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportImpurePipes(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow impure pipes in templates.",
			recommended: false
		},
		messages: {
			impurePipe:
				"The `{{name}}` pipe is impure: Angular runs it again on every change detection, even when its input has not changed. Use a pure pipe, or derive the value with `computed()`.",
			impurePipeInComponents:
				"The `{{name}}` pipe is impure in {{components}}: Angular runs it again on every change detection, even when its input has not changed. Use a pure pipe, or derive the value with `computed()`."
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-impure-pipes"
};
