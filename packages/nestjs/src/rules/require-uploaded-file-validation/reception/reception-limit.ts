import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON, nestDecorator } from "../../../nest-decorator";
import type { Evidence } from "../evidence/evidence";
import { strongest } from "../evidence/strongest";
import { fileSizeLimit } from "./file-size-limit";

/** The file size limit of a Multer interceptor, or `opaque` for what may apply one the file does not show. */
type Applied = Evidence | "opaque";

/**
 * What the file shows about a reception limit for the files a handler is
 * sent: `limits.fileSize` in the options of a Multer interceptor that
 * `@UseInterceptors()` of `@nestjs/common` applies to the handler or to its
 * class.
 *
 * Once a Multer interceptor is found, its options decide. Without one, the
 * limit is `unknown` when something may apply an interceptor the file does
 * not show: a decorator that is not a NestJS import, an interceptor that is
 * neither a Multer call nor a `new` expression, or a base class, whose
 * interceptors the controller inherits.
 *
 * Resolves names in scope: call it while visiting.
 */
export function receptionLimit(
	sourceCode: SourceCode,
	controller: ESTree.Class,
	method: ESTree.MethodDefinition
): Evidence {
	const applied = [...method.decorators, ...controller.decorators].flatMap((decorator) =>
		appliedBy(sourceCode, decorator)
	);

	const limits = applied.filter((interceptor) => interceptor !== "opaque");
	if (limits.length > 0) {
		return strongest(limits);
	}

	if (controller.superClass !== null || applied.includes("opaque")) {
		return "unknown";
	}

	return "absent";
}

function appliedBy(sourceCode: SourceCode, decorator: ESTree.Decorator): Applied[] {
	const resolved = nestDecorator(sourceCode, decorator);
	if (resolved === null) {
		return ["opaque"];
	}

	if (resolved.package !== NEST_COMMON || resolved.name !== "UseInterceptors") {
		return [];
	}

	return resolved.arguments.flatMap((argument) => appliedInterceptor(sourceCode, argument));
}

function appliedInterceptor(sourceCode: SourceCode, argument: ESTree.Argument): Applied[] {
	if (argument.type === "SpreadElement") {
		return ["opaque"];
	}

	// An interceptor instance is not a Multer interceptor, which is the class a call returns.
	if (unwrapExpression(argument).type === "NewExpression") {
		return [];
	}

	return [fileSizeLimit(sourceCode, argument) ?? "opaque"];
}
