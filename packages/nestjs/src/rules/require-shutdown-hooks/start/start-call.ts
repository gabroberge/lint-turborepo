import type { Ranged } from "@gabroberge/oxlint-estree";
import { startOf } from "@gabroberge/oxlint-estree";

import type { MethodCall } from "../../../application-bootstrap";

const STARTING_METHODS = new Set(["listen", "startAllMicroservices"]);

/**
 * The first call, in source order, that makes an application listen:
 * `listen()` or `startAllMicroservices()`. `null` when none of `calls` does,
 * as for an application that is only initialized.
 */
export function startCall<Call extends Ranged>(calls: readonly MethodCall<Call>[]): Call | null {
	const starts = calls.filter((call) => STARTING_METHODS.has(call.method)).map((call) => call.node);
	const [first] = starts.toSorted((left, right) => startOf(left) - startOf(right));

	return first ?? null;
}
