import type ts from "typescript";

import { hostSource } from "./typed-host";

/** How the host's checker writes `type`, or `null` for no type. */
export function typeText(type: ts.Type | null): string | null {
	if (type === null) {
		return null;
	}

	return hostSource.checker.typeToString(type);
}
