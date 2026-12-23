import type { ModuleDefinition, TokenIdentity } from "../module-metadata";
import type { ModuleRole } from "./module-index";

export interface ListedToken {
	role: ModuleRole;
	token: TokenIdentity;
}

const ROLES: readonly ModuleRole[] = ["controllers", "exports", "imports", "providers"];

/**
 * The tokens a module lists by name in its arrays, in `@Module` and in the
 * objects its static methods return, each with the array that lists it: a
 * class or a token written as a reference, behind `forwardRef`, or as the
 * class a dynamic module method is called on. A provider object lists
 * nothing: it registers its token instead.
 */
export function listedTokens(definition: ModuleDefinition): ListedToken[] {
	return [definition.decorator, ...definition.dynamic].flatMap((metadata) =>
		ROLES.flatMap((role) =>
			metadata[role].entries.flatMap((entry) => {
				if (entry.kind === "provider" || entry.kind === "unknown") {
					return [];
				}

				return [{ role, token: entry.token }];
			})
		)
	);
}
