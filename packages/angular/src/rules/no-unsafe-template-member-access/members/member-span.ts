import { KeyedRead, SafeKeyedRead } from "@angular/compiler";

import type { TemplateSpan } from "../../../workspace";
import type { MemberRead } from "../template/member-read";

/** Where the linted file writes the name of a property read, or the brackets, key included, of a keyed read. */
export function memberSpan(read: MemberRead): TemplateSpan {
	if (read instanceof KeyedRead || read instanceof SafeKeyedRead) {
		return { end: read.sourceSpan.end, start: read.receiver.sourceSpan.end };
	}

	return { end: read.nameSpan.end, start: read.nameSpan.start };
}
