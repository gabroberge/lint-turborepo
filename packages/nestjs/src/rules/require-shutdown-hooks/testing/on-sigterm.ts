import type { Reach, Registration } from "../../../application-bootstrap";

/** The registration of a handler with `process.on()` for `SIGTERM`, reached as `reach` says. */
export function onSigterm(reach: Reach = { kind: "always" }): Registration {
	return { arguments: ["SIGTERM", null], callee: { kind: "global", members: ["on"], name: "process" }, reach };
}
