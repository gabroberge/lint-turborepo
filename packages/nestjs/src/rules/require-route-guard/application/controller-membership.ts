import type { ApplicationModules } from "../../../application-index";
import type { TokenIdentity } from "../../../module-metadata";
import { entryToken, isCompleteList, sameToken } from "../../../module-metadata";

/**
 * Whether an application serves a controller:
 * - `member`: a module of the application lists it in `controllers`;
 * - `absent`: every module was read and none lists it;
 * - `unknown`: none that was read lists it, and one may where the modules
 *   could not be read.
 */
export type Membership = "absent" | "member" | "unknown";

export function controllerMembership(modules: ApplicationModules, controller: TokenIdentity): Membership {
	const controllers = modules.modules.map((reached) => reached.metadata.controllers);
	const listed = controllers.some((list) => list.entries.some((entry) => sameToken(entryToken(entry), controller)));
	if (listed) {
		return "member";
	}

	if (!modules.complete || !controllers.every((list) => isCompleteList(list))) {
		return "unknown";
	}

	return "absent";
}
