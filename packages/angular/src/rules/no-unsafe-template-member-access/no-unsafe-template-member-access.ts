/**
 * Report a member that a component's template reads from a value typed
 * `any`: a property read, a safe read (`?.`) or a keyed read (`[key]`). It
 * is the template counterpart of typescript-eslint's
 * `no-unsafe-member-access`, which does not see templates.
 *
 * The type of the receiver comes from Angular's type-checking of the
 * template, so it is narrowed as the template narrows it. Of a chain of
 * reads from `any`, as `payload.user.name`, only the first is reported: the
 * others read from what it gave. Rendering expressions, event handlers and
 * host bindings are all read.
 *
 * Deliberate limitations:
 * - A name that Angular could not resolve is not `any`: the compiler reports
 *   it.
 * - `$any(x)` is how a template opts out: what is read from it, or from a
 *   member of it, is not reported. `unknown` is not either.
 * - A typed receiver read with a key that is `any` is not reported.
 * - The `any` of a call is reported by `no-unsafe-template-call`, and where a
 *   member is read from the result of such a call, both rules report.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportUnsafeMembers } from "./report/report-unsafe-members";

const MEMBER = "`{{name}}` is read from a value typed `any`, so the read is unchecked. Give the receiver a type.";
const KEY = "A key is read from a value typed `any`, so the read is unchecked. Give the receiver a type.";

export const noUnsafeTemplateMemberAccessRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportUnsafeMembers(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow reading a member of a template value typed `any`.",
			recommended: false
		},
		messages: {
			unsafeKey: KEY,
			unsafeKeyInComponents: `A key is read from a value typed \`any\` in {{components}}, so the read is unchecked there. Give the receiver a type.`,
			unsafeMember: MEMBER,
			unsafeMemberInComponents:
				"`{{name}}` is read from a value typed `any` in {{components}}, so the read is unchecked there. Give the receiver a type."
		},
		schema: [],
		type: "problem"
	},
	name: "no-unsafe-template-member-access"
};
