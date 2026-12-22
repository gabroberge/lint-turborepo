/**
 * Report a public member of a component, written with `public` or with no
 * modifier, that the component's template or host bindings use and that
 * nothing outside the class uses. Angular's style guide asks for
 * `protected` on such members: they are not part of what parents, queries
 * and tests reach.
 *
 * The template is the component's whole template, inline or in a template
 * file, and what it uses is what Angular resolves its names to: a template
 * variable named like a member is not the member.
 *
 * Not reported, as members that something reaches by another way than the
 * class and its template:
 * - inputs, outputs, models and queries, by their initializer function,
 *   their decorator or the `inputs`, `outputs` and `queries` of the
 *   component's decorator. `prefer-protected-outputs` owns outputs;
 * - a decorated, a `static` and an ES `#private` member;
 * - a member marked `override`, or whose name a class or an interface the
 *   component extends or implements declares;
 * - a member that a property access outside the class resolves to, in any
 *   file of the program: `cart().checkout()` after `viewChild(Cart)`, or
 *   `fixture.componentInstance.total` in a spec the program holds.
 *
 * The rule lints the component's TypeScript file and reports on the
 * member's name. It has no fix: changing the visibility can break a file
 * the program does not hold.
 *
 * Deliberate limitations:
 * - Directives are not judged: only classes with `@Component`.
 * - A use from another component's template, through a `#ref` or an
 *   `exportAs`, is not seen, nor a use from a file outside the program,
 *   such as a spec of another `tsconfig`, or a destructuring of the
 *   component.
 * - A component that a library exports is public API that its consumers
 *   use: a library should turn the rule off for those.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportTemplateOnlyMembers } from "./report/report-template-only-members";

export const preferProtectedTemplateMembersRule: PluginRule = {
	create(context) {
		if (context.physicalFilename.endsWith(".html")) {
			return {};
		}

		return templateVisitor(context, (contexts) => {
			reportTemplateOnlyMembers(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description:
				"Require `protected` on public component members that only the component's template uses outside the class.",
			recommended: false
		},
		messages: {
			templateOnlyMember:
				"Outside its class, only the component's template uses `{{member}}`: declare it `protected`, as the Angular style guide recommends for template members."
		},
		schema: [],
		type: "suggestion"
	},
	name: "prefer-protected-template-members"
};
