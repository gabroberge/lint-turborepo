import type { Context } from "@oxlint/plugins";

import type { TemplateContext } from "../../../workspace";
import { reportComponentFindings } from "../../../workspace";
import type { AsyncKind } from "../values/async-kind";
import { asyncValues } from "../values/async-values";

interface KindText {
	kind: string;
	remedy: string;
}

const KINDS: Record<AsyncKind, KindText> = {
	observable: {
		kind: "an observable",
		remedy: "Unwrap it before the template reads it, for example with a signal made by `toSignal()`."
	},
	promise: {
		kind: "a promise",
		remedy: "Resolve it in the component before the template reads it, for example into a signal."
	}
};

/**
 * Report each expression that holds an observable or a promise where the
 * template uses its value, where the linted file writes it. One that does
 * so for only some of the components sharing a template names them.
 */
export function reportAsyncValues(context: Context, contexts: readonly TemplateContext[]): void {
	reportComponentFindings(context, contexts, asyncValues, (value) => ({
		data: { ...KINDS[value.kind], type: value.type },
		messageId: value.position,
		span: value.span
	}));
}
