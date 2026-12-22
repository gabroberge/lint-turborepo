/**
 * Report a `private` or `protected` member of a component that nothing
 * uses: not its class, not its template, inline or in a template file, and
 * not its host bindings. TypeScript's `noUnusedLocals` does not see the
 * template: it reports a `private` member that only the template reads,
 * and never reports a `protected` one.
 *
 * What the template uses is what Angular resolves its names to, with its
 * `track` expressions, `@let` declarations, event listeners and two-way
 * bindings. In the class, any identifier with the member's name outside the
 * member's own declarations is a use, as is the string key of an element
 * access, as in `this["total"]`. A write is a use.
 *
 * Not judged: a class that is `abstract` or that a class of the project
 * extends, a class that reads `this[key]` with a key that names no member
 * statically, and a component whose template Angular could not read in
 * full, because of a syntax error or a template file it could not find.
 *
 * Not reported:
 * - public members, which code outside the class may use;
 * - inputs, outputs, models and queries, decorated and `static` members,
 *   members marked `override` or whose name a type the class extends or
 *   implements declares, and the lifecycle hooks;
 * - a field whose type is the `EffectRef` of `effect()`, the
 *   `AfterRenderRef` of `afterNextRender()` and the other render hooks, or
 *   an RxJS `Subscription`: it is kept for what its initializer starts.
 *
 * Deliberate limitations:
 * - Directives are not judged: only classes with `@Component`.
 * - A member that is only written, or a signal that is only set, is used.
 * - A local variable or a parameter named like the member hides it.
 * - ES `#private` members are left to ESLint's
 *   `no-unused-private-class-members`.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportUnusedMembers } from "./report/report-unused-members";

export const noUnusedComponentMembersRule: PluginRule = {
	create(context) {
		if (context.physicalFilename.endsWith(".html")) {
			return {};
		}

		return templateVisitor(context, (contexts) => {
			reportUnusedMembers(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description:
				"Disallow private and protected component members that neither the class, its template nor its host bindings use.",
			recommended: false
		},
		messages: {
			unusedMember: "Nothing in its class, its template or its host bindings uses `{{member}}`: remove it."
		},
		schema: [],
		type: "problem"
	},
	name: "no-unused-component-members"
};
