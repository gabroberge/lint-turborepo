import type { TypedSource } from "@gabroberge/oxlint-testing";
import { typedSource } from "@gabroberge/oxlint-testing";
import { fileURLToPath } from "node:url";

/** A typed source over `code`, read as a file of this package: its imports resolve as the package's do. */
export function typed(code: string): TypedSource {
	return typedSource(code, fileURLToPath(new URL("typed-source.ts", import.meta.url)));
}
