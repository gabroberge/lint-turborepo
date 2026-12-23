import type { CalleeIdentity, Registration } from "../../../application-bootstrap";

const PROCESS_MODULES = new Set(["node:process", "process"]);

const REGISTERING_METHODS = new Set(["on", "once"]);

const SIGNAL_NAME = /^SIG[A-Z\d]+$/u;

/**
 * Whether a call registers a handler for a process signal: `process.on()`
 * or `process.once()`, on the global `process` or on an import of
 * `node:process`, with a constant signal name as its first argument, such as
 * `"SIGTERM"`. An event that is not a signal, such as `exit`, and a name the
 * file does not show are not one.
 */
export function isSignalRegistration(registration: Registration): boolean {
	const [event] = registration.arguments;
	if (event === undefined || event === null || !SIGNAL_NAME.test(event)) {
		return false;
	}

	return registersOnProcess(registration.callee);
}

function isRegisteringMember(members: readonly string[]): boolean {
	const [method] = members;

	return members.length === 1 && method !== undefined && REGISTERING_METHODS.has(method);
}

function registersOnProcess(callee: CalleeIdentity): boolean {
	if (callee.kind === "global") {
		return callee.name === "process" && isRegisteringMember(callee.members);
	}

	if (callee.kind !== "import" || !PROCESS_MODULES.has(callee.source)) {
		return false;
	}

	if (callee.name === "default") {
		return isRegisteringMember(callee.members);
	}

	return callee.members.length === 0 && REGISTERING_METHODS.has(callee.name);
}
