import type { Membership } from "../application/controller-membership";
import type { GuardCoverage } from "../guard/application-guard";

/** What one application says of the routes of a controller that declare no guard themselves. */
export interface ApplicationVerdict {
	guard: GuardCoverage;
	membership: Membership;
	/** The root module of the application, as a message names it. */
	name: string;
}

/**
 * What the applications of a project say, together, of such routes:
 * - `unserved`: no application serves the controller, so none has a say;
 * - `uncovered`: `applications` serve it without a global guard, and every
 *   other application that may serve it has one;
 * - `covered`: every application that may serve it has a global guard;
 * - `unknown`: anything else.
 */
export type RouteVerdict = { applications: string[]; kind: "uncovered" } | { kind: "covered" | "unknown" | "unserved" };

export function routeVerdict(verdicts: readonly ApplicationVerdict[]): RouteVerdict {
	const concerned = verdicts.filter((verdict) => verdict.membership !== "absent");
	if (concerned.length === 0) {
		return { kind: "unserved" };
	}

	const open = concerned.filter((verdict) => verdict.guard !== "covered");
	if (open.length === 0) {
		return { kind: "covered" };
	}

	if (open.some((verdict) => verdict.guard === "unknown" || verdict.membership === "unknown")) {
		return { kind: "unknown" };
	}

	return { applications: [...new Set(open.map((verdict) => verdict.name))].toSorted(), kind: "uncovered" };
}
