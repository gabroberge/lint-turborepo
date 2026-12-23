import { unwrapExpression } from "@gabroberge/typescript-ast";
import type { ClassDeclaration, Expression } from "typescript";

import type { ProgramReader } from "../module-metadata";
import { nameToken } from "../module-metadata";
import { NEST_COMMON, typedNestDecorators } from "../nest-decorator";
import type { AppliedEnhancer, EnhancerDecorator } from "./module-index";

const ENHANCER_DECORATORS: readonly EnhancerDecorator[] = ["UseFilters", "UseGuards", "UseInterceptors", "UsePipes"];

/**
 * The enhancers a class applies by name: each argument of `@UseGuards()`,
 * `@UseInterceptors()`, `@UsePipes()` and `@UseFilters()` of
 * `@nestjs/common`, on the class and on its methods, that is a name bound to
 * a declaration of the project, in source order. Any other argument is left
 * out: an instance, a call, a spread, a class of a package.
 */
export function appliedEnhancers(reader: ProgramReader, declaration: ClassDeclaration): AppliedEnhancer[] {
	const { checker, ts } = reader;
	const methods = declaration.members.filter((member) => ts.isMethodDeclaration(member));

	return [declaration, ...methods]
		.flatMap((node) => typedNestDecorators(ts, checker, node))
		.flatMap((applied) => {
			const decorator = ENHANCER_DECORATORS.find((candidate) => candidate === applied.name);
			if (decorator === undefined || applied.package !== NEST_COMMON) {
				return [];
			}

			return applied.arguments.flatMap((argument) => namedEnhancer(reader, decorator, argument));
		});
}

function namedEnhancer(reader: ProgramReader, decorator: EnhancerDecorator, argument: Expression): AppliedEnhancer[] {
	const { ts } = reader;
	const name = unwrapExpression(ts, argument);
	if (!ts.isIdentifier(name) && !ts.isPropertyAccessExpression(name)) {
		return [];
	}

	const token = nameToken(reader, name);
	if (token.kind !== "declaration") {
		return [];
	}

	return [{ decorator, token }];
}
