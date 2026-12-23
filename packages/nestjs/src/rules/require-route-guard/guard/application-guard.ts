import { coverage } from "../../../application-bootstrap";
import type { ProjectApplication } from "../../../application-index";
import { appGuardRegistration } from "./app-guard-registration";
import { globalGuardEvidence } from "./global-guard-evidence";

/** Whether an application guards all of its routes: established either way, or not. */
export type GuardCoverage = "covered" | "uncovered" | "unknown";

const decided = new WeakMap<ProjectApplication, GuardCoverage>();

/**
 * Whether an application registers a global guard:
 * - `covered`: a module registers a provider under `APP_GUARD`, or the
 *   bootstrap code calls `useGlobalGuards()` with a guard on every run;
 * - `uncovered`: every module and the bootstrap code were read, and neither
 *   registers one;
 * - `unknown`: anything else. A module cannot be read, the call is made
 *   under a condition, or the application leaves what can be followed.
 *
 * Decided once per application, which lasts as long as its program does.
 */
export function applicationGuard(application: ProjectApplication): GuardCoverage {
	const known = decided.get(application);
	if (known !== undefined) {
		return known;
	}

	const guard = guardCoverage(application);
	decided.set(application, guard);

	return guard;
}

function guardCoverage(application: ProjectApplication): GuardCoverage {
	const provided = appGuardRegistration(application.modules);
	if (provided === "present") {
		return "covered";
	}

	const registered = coverage(application.trace(), globalGuardEvidence);
	if (registered === "always") {
		return "covered";
	}

	if (provided === "absent" && registered === "never") {
		return "uncovered";
	}

	return "unknown";
}
