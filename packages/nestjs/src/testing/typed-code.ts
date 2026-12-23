import type { TypedSource } from "@gabroberge/oxlint-testing";
import { lines, typedSource } from "@gabroberge/oxlint-testing";
import { fileURLToPath } from "node:url";

/**
 * A typed source over the lines of `code`, read as a file of this package, so
 * that its `@nestjs/…` imports resolve as the package's do. Decorators are
 * enabled and the DOM library is left out.
 */
export function typedCode(...code: string[]): TypedSource {
	return typedSource(lines(...code), fileURLToPath(new URL("typed-code-source.ts", import.meta.url)), {
		experimentalDecorators: true,
		lib: ["lib.es2023.d.ts"],
		types: []
	});
}
