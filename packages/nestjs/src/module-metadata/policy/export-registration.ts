import type { ModuleMetadata } from "../model/module-metadata";
import type { Reading } from "../model/reading";
import type { TokenIdentity } from "../model/token-identity";
import { certainToken } from "./certain-token";
import { isCompleteList } from "./is-complete-list";
import { namedToken } from "./named-token";
import { sameToken } from "./same-token";

/**
 * Whether a module with `metadata` may export `token`, which Nest accepts
 * when its `providers` register the token or when its `imports` hold the
 * module class the token is. `reading` is how `metadata` was read, which
 * decides the entries whose token is certain:
 *
 * - `present`: an entry certainly registers the token, or is that module;
 * - `absent`: no entry does, and every entry that could is known. A string
 *   is not a module class, so only `providers` then has to be known;
 * - `unknown`: the token itself is unknown, or an entry that may register it
 *   cannot be read.
 */
export function exportRegistration(
	metadata: ModuleMetadata,
	token: TokenIdentity,
	reading: Reading
): "absent" | "present" | "unknown" {
	const { imports, providers } = metadata;
	if (token.kind === "unknown") {
		return "unknown";
	}

	const registered = [
		...providers.entries.map((entry) => certainToken(entry, reading)),
		...imports.entries.map((entry) => namedToken(entry, reading))
	];
	if (registered.some((candidate) => sameToken(candidate, token))) {
		return "present";
	}

	if (!isCompleteList(providers, (entry) => certainToken(entry, reading))) {
		return "unknown";
	}

	if (token.kind !== "string" && !isCompleteList(imports, (entry) => namedToken(entry, reading))) {
		return "unknown";
	}

	return "absent";
}
