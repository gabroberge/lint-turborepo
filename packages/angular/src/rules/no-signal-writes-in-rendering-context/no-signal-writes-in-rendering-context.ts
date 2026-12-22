/**
 * Report a signal write that happens while Angular renders a template or
 * the host bindings of a component. Angular throws NG0600 for it at run
 * time, on the code path that happens to write, and no compiler diagnostic
 * announces it.
 *
 * A rendering expression is one Angular evaluates to render: an
 * interpolation, a property, attribute, class or style binding, the
 * expression of a control-flow block, a `@let`, a `track` expression and
 * the `host` property bindings. The handler of an event binding, a host
 * listener and the write half of a two-way binding are not.
 *
 * Reported:
 * - a call of `set` or `update` on a writable signal of `@angular/core`
 *   (`WritableSignal`, `ModelSignal`, what `linkedSignal` returns) made by
 *   the template, such as `{{ counter.set(1) }}`;
 * - a read of a getter, or a call of a method, of the component whose own
 *   body makes such a call.
 *
 * Deliberate limitations:
 * - Signals are recognized by the type of the receiver and by where `set`
 *   or `update` is declared, not by their names.
 * - Only a write directly in the body of the getter or method counts. Not
 *   followed: a write behind another call, in a nested function (the
 *   callback of `effect`, `untracked`, `subscribe`, `setTimeout`, `then`),
 *   in an async method, and in a getter or method declared outside the
 *   project.
 * - A pipe's `transform` and a `computed()` callback are not judged.
 * - `any` and what Angular gives no type are not judged.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { templateVisitor } from "../../workspace";
import { reportSignalWrites } from "./report/report-signal-writes";

const WHY =
	"throws NG0600 at run time, since Angular does not allow writing a signal while it renders the template. Move the write to an event handler or an effect, or derive the value with `computed()`.";

export const noSignalWritesInRenderingContextRule: PluginRule = {
	create(context) {
		return templateVisitor(context, (contexts) => {
			reportSignalWrites(context, contexts);
		});
	},
	defaultSeverity: "error",
	meta: {
		defaultOptions: [],
		docs: {
			description: "Disallow signal writes that happen while a template renders.",
			recommended: false
		},
		messages: {
			directWrite: `\`{{call}}\` writes a signal in the template, which ${WHY}`,
			directWriteInComponents: `In {{components}}, \`{{call}}\` writes a signal in the template, which ${WHY}`,
			writeInMember: `\`{{member}}\` is read while the template renders, and \`{{call}}\` in it writes a signal, which ${WHY}`,
			writeInMemberInComponents: `In {{components}}, \`{{member}}\` is read while the template renders, and \`{{call}}\` in it writes a signal, which ${WHY}`
		},
		schema: [],
		type: "problem"
	},
	name: "no-signal-writes-in-rendering-context"
};
