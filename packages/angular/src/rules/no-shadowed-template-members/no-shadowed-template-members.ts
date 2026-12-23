/**
 * Report a name that a component's template declares and that hides another
 * one in the scope of its declaration. Every read of the name in that scope
 * gets the template's declaration, whatever the component's member of the
 * same name is, and the template still compiles when the types fit.
 *
 * The declarations are `@let`, the item of a `@for` and its aliases, the
 * alias of `@if (…; as x)` and `*ngIf="… as x"`, the variables of an
 * `<ng-template>` and of a structural directive, `#ref` references and the
 * parameters of an arrow function. The name is reported when it is:
 * - a member of the component class: an instance property, method or
 *   accessor, inherited ones included;
 * - declared in an enclosing template scope. Scopes are Angular's: each
 *   block and each `<ng-template>` or structural directive opens one, a
 *   `#ref` belongs to the scope of the template its element is in, and an
 *   arrow function's parameters are scoped to the arrow.
 *
 * A name that hides both is reported for the nearest, the enclosing scope's.
 * Angular itself rejects a name declared twice in the same scope.
 *
 * Not reported: an alias or a `@let` whose value is exactly a read or a
 * call of the member it is named after, as `@if (user(); as user)`. It is
 * the member's own value, so no reader is misled. Neither is a `#ref` whose
 * member is the `viewChild()` or `viewChild.required()` given its name
 * alone, when the reference is all the query can match: the only reference
 * of this name in the template, outside a `@for`. The query resolves to
 * that reference.
 *
 * Deliberate limitations:
 * - The implicit variables of a `@for`, such as `$index`, are not
 *   declarations of the template.
 * - A member is the name the type checker lists on the class's instance
 *   type: an ES `#private` member is none.
 * - The reference of a query is exempt only for a `viewChild()` field of
 *   the component class itself, without options. A query with `read`, a
 *   plural, content, decorated or inherited one is a member like another.
 * - A reference in an `<ng-template>` or under a structural directive is
 *   taken to be rendered once, which the rule cannot tell.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportShadowings } from "./report/report-shadowings";

const MEMBER =
	"{{kind}} `{{name}}` hides the member `{{name}}` of the component: every read of `{{name}}` in its scope gets this declaration, not the member. Rename it.";
const VARIABLE =
	"{{kind}} `{{name}}` hides the {{hides}} `{{name}}` of an enclosing scope: every read of `{{name}}` in its scope gets this declaration, not the outer one. Rename it.";

export const noShadowedTemplateMembersRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportShadowings(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description:
				"Disallow template declarations that hide a member of the component or a variable of an enclosing scope.",
			recommended: false
		},
		messages: {
			shadowsMember: `The ${MEMBER}`,
			shadowsMemberInComponents: `In {{components}}, the ${MEMBER}`,
			shadowsVariable: `The ${VARIABLE}`,
			shadowsVariableInComponents: `In {{components}}, the ${VARIABLE}`
		},
		schema: [],
		type: "suggestion"
	},
	name: "no-shadowed-template-members"
};
