import type { TypeScript } from "@gabroberge/typescript-ast";
import { importedValue, unwrapExpression } from "@gabroberge/typescript-ast";
import type { Decorator, Expression, Node, TypeChecker } from "typescript";

const NEST_SCOPE = "@nestjs/";

export interface TypedNestDecorator {
	/** The arguments of the decorator call, none for a bare `@Decorator`. */
	arguments: readonly Expression[];
	/** The name the package exports the decorator under, whatever its local alias. */
	name: string;
	/** The `@nestjs/…` module specifier the decorator is imported from. */
	package: string;
}

/**
 * The NestJS decorators of a node of a TypeScript program, in source order:
 * the counterpart of `nestDecorator` for a class, a member or a parameter
 * read from the program. A decorator counts when it is bound to a value
 * import from an `@nestjs/…` package, as the file writes that import.
 */
export function typedNestDecorators(ts: TypeScript, checker: TypeChecker, node: Node): TypedNestDecorator[] {
	if (!ts.canHaveDecorators(node)) {
		return [];
	}

	const decorators = ts.getDecorators(node) ?? [];

	return decorators.flatMap((decorator) => {
		const resolved = typedNestDecorator(ts, checker, decorator);
		if (resolved === null) {
			return [];
		}

		return [resolved];
	});
}

function typedNestDecorator(ts: TypeScript, checker: TypeChecker, decorator: Decorator): TypedNestDecorator | null {
	const expression = unwrapExpression(ts, decorator.expression);
	if (!ts.isCallExpression(expression)) {
		return withArguments(ts, checker, expression, []);
	}

	return withArguments(ts, checker, unwrapExpression(ts, expression.expression), expression.arguments);
}

function withArguments(
	ts: TypeScript,
	checker: TypeChecker,
	target: Expression,
	args: readonly Expression[]
): TypedNestDecorator | null {
	const imported = importedValue(ts, checker, target);
	if (imported?.source.startsWith(NEST_SCOPE) !== true) {
		return null;
	}

	return { arguments: args, name: imported.name, package: imported.source };
}
