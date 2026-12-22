import { PropertyRead, SafePropertyRead } from "@angular/compiler";

import type { TemplateContext } from "../../../workspace";
import { templateMembers } from "../template/template-members";
import { directWrite } from "./direct-write";
import { memberWrite } from "./member-write";
import type { SignalWrite } from "./signal-write";

/**
 * The signal writes that happen while Angular renders the nodes of a
 * template context: a call of `set` or `update` on a writable signal, and a
 * read of a getter or a call of a method of the component that holds one.
 */
export function signalWrites(context: TemplateContext): SignalWrite[] {
	const { calls, reads } = templateMembers(context.nodes);
	const writes: SignalWrite[] = [];

	for (const call of calls) {
		const callee = call.receiver;
		if (!(callee instanceof PropertyRead || callee instanceof SafePropertyRead)) {
			continue;
		}

		const direct = directWrite(context, callee);
		if (direct !== null) {
			writes.push({ call: direct, member: null, span: call.sourceSpan });

			continue;
		}

		const inMember = memberWrite(context, callee);
		if (inMember !== null) {
			writes.push({ call: inMember, member: callee.name, span: call.sourceSpan });
		}
	}

	for (const read of reads) {
		const inMember = memberWrite(context, read);
		if (inMember !== null) {
			writes.push({ call: inMember, member: read.name, span: read.sourceSpan });
		}
	}

	return writes;
}
