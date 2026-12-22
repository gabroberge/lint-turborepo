/**
 * Report the deprecated APIs a component's template uses: members read in
 * its expressions, components and directives, their inputs and outputs, and
 * pipes.
 *
 * Angular's compiler does not report them: only its language service does,
 * as suggestions in an editor. This rule asks the compiler what each name of
 * the template resolves to, and reads the `@deprecated` tag of what
 * TypeScript declares for it. It lints a component's `.ts` file for its
 * inline template and host bindings, and an `.html` file for each component
 * that names it in `templateUrl`.
 *
 * Deliberate limitations:
 * - A name Angular resolves to nothing, or to a name the template declares,
 *   is not reported.
 * - A member with several declarations, such as the overloads of a method,
 *   is deprecated when each of them is: a call is not matched to the
 *   overload it resolves to.
 * - A host directive is not reported where its host is used.
 * - The inputs and outputs of a deprecated directive are not reported: the
 *   directive is.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportDeprecatedUses } from "./report/report-deprecated-uses";

export const noDeprecatedTemplateApiRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportDeprecatedUses(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow deprecated members, components, directives, pipes, inputs and outputs in templates.",
			recommended: false
		},
		messages: {
			deprecated: "{{api}} is deprecated.",
			deprecatedInComponents: "{{api}} is deprecated in {{components}}.",
			deprecatedWithReason: "{{api}} is deprecated: {{reason}}",
			deprecatedWithReasonInComponents: "{{api}} is deprecated in {{components}}: {{reason}}"
		},
		schema: [],
		type: "problem"
	},
	name: "no-deprecated-template-api"
};
