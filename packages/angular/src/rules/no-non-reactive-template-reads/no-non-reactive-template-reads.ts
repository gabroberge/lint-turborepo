/**
 * Report a read of mutable state that a component's template makes without
 * a signal. It is an opinionated rule for components whose state lives in
 * signals: it warns by default.
 *
 * The rule follows each chain of member reads from the component, such as
 * `state.user.name`, and reports the first member that is a property which
 * can be assigned again and holds plain data. What Angular resolves each
 * name to and its TypeScript declaration decide, not how the expression is
 * written. Not reported:
 * - a signal, a Signal Forms field or a function, which is called to be
 *   read;
 * - a `readonly` property, an enum member, a property of a const context
 *   or of a `Readonly` type: a constant;
 * - a name the template declares, such as a `@let` or a `@for` item;
 * - an input of the component, which Angular sets itself;
 * - what a call, a pipe or a keyed read gives: data derived from a signal
 *   is reached through the call of that signal;
 * - the handler of an event binding, which does not render the template.
 *
 * Deliberate limitations:
 * - A method and an accessor are not judged, whatever they read.
 * - The content of a `readonly` property is judged by the properties read
 *   from it, so iterating a mutable array with `@for` is not reported.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportNonReactiveReads } from "./report/report-non-reactive-reads";

const WHY =
	"reads a mutable property that is not a signal: assigning it does not notify Angular by itself, so the view only shows the new value when something else triggers change detection. Hold the value in a signal, or make the property `readonly` if it never changes.";

export const noNonReactiveTemplateReadsRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportNonReactiveReads(context, contexts);
		});
	},
	defaultSeverity: "warn",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow template reads of mutable state that is not held in a signal.",
			recommended: false
		},
		messages: {
			nonReactiveRead: `\`{{path}}\` ${WHY}`,
			nonReactiveReadInComponents: `In {{components}}, \`{{path}}\` ${WHY}`
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-non-reactive-template-reads"
};
