import type { ApplicationModules } from "../../../application-index";
import type { ModuleEntry } from "../../../module-metadata";
import { globalEnhancerToken, isCompleteList, providedToken } from "../../../module-metadata";
import type { Presence } from "./presence";

/**
 * Whether a module of an application registers a provider under `APP_GUARD`
 * of `@nestjs/core`, whichever module and however the provider supplies the
 * guard. `unknown` when none was read and one may be registered where the
 * modules could not be read: below an import that cannot be followed, or in
 * a `providers` array with an entry that cannot be told.
 */
export function appGuardRegistration(modules: ApplicationModules): Presence {
	const providers = modules.modules.map((reached) => reached.metadata.providers);
	if (providers.some((list) => list.entries.some(isAppGuard))) {
		return "present";
	}

	if (!modules.complete || !providers.every((list) => isCompleteList(list, providedToken))) {
		return "unknown";
	}

	return "absent";
}

function isAppGuard(entry: ModuleEntry): boolean {
	return entry.kind === "provider" && globalEnhancerToken(entry.token)?.enhancer === "guard";
}
