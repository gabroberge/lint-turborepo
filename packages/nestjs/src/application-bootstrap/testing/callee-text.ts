import type { CalleeIdentity } from "../model/callee-identity";

/** A callee identity as text: `process.on` for a global, `source#name.member` for an import, `?` when unknown. */
export function calleeText(callee: CalleeIdentity): string {
	if (callee.kind === "unknown") {
		return "?";
	}

	const path = [callee.name, ...callee.members].join(".");
	if (callee.kind === "global") {
		return path;
	}

	return `${callee.source}#${path}`;
}
