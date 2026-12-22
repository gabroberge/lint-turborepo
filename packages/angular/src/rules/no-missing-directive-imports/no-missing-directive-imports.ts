/**
 * Report a static attribute of a template that the selector of a directive
 * or a component matches, while the component of the template does not
 * import it. Angular reports nothing: the attribute stays a plain HTML
 * attribute and the directive never runs, as a `routerLink="/orders"`
 * written in a component that does not import `RouterLink`.
 *
 * The candidates are the directives and components of the Angular program
 * that a component can import: standalone, or exported by an NgModule. A
 * selector matches as Angular matches it, on the element's name, its
 * attributes and its bindings, and the alternative that matches must
 * require a static attribute of the element that can only be meant for a
 * directive: one the DOM does not know for the element, and none of
 * `class`, `style`, `role`, `ngProjectAs`, `i18n`, `i18n-*`, `data-*` and
 * `aria-*`. So `NgForm` does not match a `<form>`, and `RequiredValidator`
 * matches `<input required ngModel>` through `ngModel`, not
 * `<input required>`. All the directives matching the same attribute are
 * reported together, on its name.
 *
 * Not reported:
 * - a directive the component applies to the element, through its imports,
 *   an NgModule, its `deferredImports` or the `hostDirectives` of another;
 * - an attribute that a directive applied to the element already reads,
 *   by its selector or as an input;
 * - the template of a component whose schemas contain
 *   `CUSTOM_ELEMENTS_SCHEMA` or `NO_ERRORS_SCHEMA`, or whose imports
 *   Angular cannot resolve in full.
 *
 * Deliberate limitations:
 * - An element selector, a property binding, a structural directive and a
 *   control flow directive are left to Angular, which reports them (NG8001,
 *   NG8002, NG8116, NG8103).
 * - A package is known once a file of the program imports from it: the
 *   directives of a package no file imports from are no candidates.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportMissingImports } from "./report/report-missing-imports";

const NEVER_RUNS = "stays a plain HTML attribute";

export const noMissingDirectiveImportsRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportMissingImports(context, contexts);
		});
	},
	defaultSeverity: "warn",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow attributes that match a directive the component does not import.",
			recommended: false
		},
		messages: {
			missingImport: `{{directives}} matches the attribute \`{{attribute}}\`, but the component does not import it: the attribute ${NEVER_RUNS} and the directive never runs. Add {{imports}} to the component's \`imports\`.`,
			missingImportInComponents: `{{directives}} matches the attribute \`{{attribute}}\`, but it is not imported in {{components}}: there the attribute ${NEVER_RUNS} and the directive never runs. Add {{imports}} to the \`imports\` of {{components}}.`,
			missingImports: `{{directives}} match the attribute \`{{attribute}}\`, but the component does not import them: the attribute ${NEVER_RUNS} and the directives never run. Add {{imports}} to the component's \`imports\`.`,
			missingImportsInComponents: `{{directives}} match the attribute \`{{attribute}}\`, but they are not imported in {{components}}: there the attribute ${NEVER_RUNS} and the directives never run. Add {{imports}} to the \`imports\` of {{components}}.`
		},
		schema: [],
		type: "problem"
	},
	name: "no-missing-directive-imports"
};
