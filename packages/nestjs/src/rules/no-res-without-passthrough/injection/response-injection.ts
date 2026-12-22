import type { ESTree } from "@oxlint/plugins";

import type { Passthrough } from "../passthrough/passthrough-of";

/** A handler parameter decorated with `@Res()`, `@Response()` or `@Next()`. */
export interface ResponseInjection {
	/** The decorator call: `Res()` in `@Res()`. */
	call: ESTree.CallExpression;
	/** The name `@nestjs/common` exports the decorator under. */
	decorator: "Next" | "Res" | "Response";
	/** The name of the parameter, `null` when it is not a plain name. */
	parameter: string | null;
	/** Always `off` for `@Next()`, which takes no options. */
	passthrough: Passthrough;
}
