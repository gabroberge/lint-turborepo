import { decoratorArguments, decoratorTarget, importedValue, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

const NEST_SCOPE = "@nestjs/";

export interface NestDecorator {
	/** The arguments of the decorator call, none for a bare `@Decorator`. */
	arguments: ESTree.Argument[];
	/** The name the package exports the decorator under, whatever its local alias. */
	name: string;
	/** The `@nestjs/…` module specifier the decorator is imported from. */
	package: string;
}

/**
 * The NestJS export a decorator resolves to, with its call arguments:
 * `@Injectable()`, an alias of it, or `@nest.Injectable()`, bound to a value
 * import from an `@nestjs/…` package. `null` for anything else, including a
 * type-only import, a name a closer declaration shadows, and a decorator
 * built by `applyDecorators` or a local factory.
 */
export function nestDecorator(sourceCode: SourceCode, decorator: ESTree.Decorator): NestDecorator | null {
	const expression = unwrapExpression(decorator.expression);

	const imported = importedValue(sourceCode, unwrapExpression(decoratorTarget(expression)));
	if (imported?.source.startsWith(NEST_SCOPE) !== true) {
		return null;
	}

	return {
		arguments: decoratorArguments(expression),
		name: imported.name,
		package: imported.source
	};
}
