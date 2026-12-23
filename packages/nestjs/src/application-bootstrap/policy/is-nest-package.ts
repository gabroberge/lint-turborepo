import type { CalleeIdentity } from "../model/callee-identity";

/**
 * Whether a callee is a function, or a member of a value, imported from a
 * `@nestjs/…` package. Decided by the import, never by the name.
 */
export function isNestPackage(identity: CalleeIdentity): boolean {
	return identity.kind === "import" && identity.source.startsWith("@nestjs/");
}
