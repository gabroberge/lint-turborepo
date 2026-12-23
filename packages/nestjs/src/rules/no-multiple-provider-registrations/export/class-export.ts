import type { ModuleDefinition, ModuleEntry, TokenIdentity } from "../../../module-metadata";
import { certainToken, fullMetadata, sameToken } from "../../../module-metadata";

/**
 * Whether a module exports a class:
 *
 * - `present`: an entry of its `exports` is the class;
 * - `absent`: none is, and every entry that could be is read;
 * - `unknown`: none that is read is, and `exports` has a part that is not.
 */
export type ClassExport = "absent" | "present" | "unknown";

/**
 * Whether a module read from a TypeScript program exports the class
 * `token`, in `@Module` or in an object one of its static methods returns:
 * by its name, behind `forwardRef`, or as the token of a provider object. A
 * dynamic module call exports a module, never the class.
 */
export function classExport(definition: ModuleDefinition, token: TokenIdentity): ClassExport {
	const exported = fullMetadata(definition).exports;
	if (exported.entries.some((entry) => sameToken(certainToken(entry, "program"), token))) {
		return "present";
	}

	if (!exported.resolved || exported.entries.some((entry) => isUnread(entry))) {
		return "unknown";
	}

	return "absent";
}

function isUnread(entry: ModuleEntry): boolean {
	return entry.kind !== "dynamic-module" && certainToken(entry, "program").kind === "unknown";
}
