import type { TypeScript } from "@gabroberge/typescript-ast";
import type { ClassDeclaration, TypeChecker } from "typescript";

import { NEST_COMMON, typedNestDecorators } from "../nest-decorator";
import type { InjectionScope } from "./injection-scope";
import { typedScopeOfOptions } from "./typed-scope-of-options";

/**
 * The injection scope a class of a TypeScript program declares, the
 * counterpart of `declaredScope`: through its own `@Injectable` or
 * `@Controller` of `@nestjs/common`, `@Injectable` first when it has both.
 * `null` when the class has neither.
 */
export function typedDeclaredScope(
	ts: TypeScript,
	checker: TypeChecker,
	declaration: ClassDeclaration
): InjectionScope | null {
	const decorators = typedNestDecorators(ts, checker, declaration).filter(
		(decorator) => decorator.package === NEST_COMMON
	);
	const decorator =
		decorators.find((candidate) => candidate.name === "Injectable") ??
		decorators.find((candidate) => candidate.name === "Controller");
	if (decorator === undefined) {
		return null;
	}

	return typedScopeOfOptions(ts, checker, decorator.arguments);
}
