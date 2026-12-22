/**
 * Recommend a signal over the `async` pipe in a component's template. The
 * pipe subscribes when the template renders and gives `null` until the
 * first value; a signal, such as one `toSignal()` makes from an observable,
 * is read like any other state of the component.
 *
 * The pipe is the `AsyncPipe` of `@angular/common`, told by the class
 * Angular resolves the name to: a pipe of the application named `async` is
 * not reported. The rule lints a component's `.ts` file for its inline
 * template, and an `.html` file for each component that names it in
 * `templateUrl`.
 *
 * The rule has no fix: replacing the pipe moves the subscription from the
 * template to the component, which changes when it starts and ends.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportAsyncPipes } from "./report/report-async-pipes";

const WHY =
	"subscribes from the template. Prefer a signal that the template reads directly, such as one `toSignal()` makes from an observable.";

export const noAsyncPipeRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportAsyncPipes(context, contexts);
		});
	},
	defaultSeverity: "warn",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Prefer signals to the `async` pipe in templates.",
			recommended: false
		},
		messages: {
			asyncPipe: `The \`async\` pipe ${WHY}`,
			asyncPipeInComponents: `In {{components}}, the \`async\` pipe ${WHY}`
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-async-pipe"
};
