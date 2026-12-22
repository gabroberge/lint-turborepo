import { unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { commonDecorator } from "../../nest-decorator";
import type { ModuleDefinition } from "../model/module-definition";
import type { ModuleMetadata } from "../model/module-metadata";
import { unresolvedMetadata } from "../policy/unresolved-metadata";
import type { LocatedEntry } from "./located-entry";
import { methodMetadata } from "./method-metadata";
import { objectMetadata } from "./object-metadata";
import { staticFunctions } from "./static-functions";

/**
 * What a class decorated with `@Module` from `@nestjs/common` declares, or
 * `null` for any other class: the metadata of the decorator, and the
 * metadata its static methods return for it. Read from this file alone, so
 * static methods a base class may bring leave `dynamicResolved` false.
 *
 * Resolves names in scope: call it while visiting.
 */
export function moduleDefinitionOf(sourceCode: SourceCode, node: ESTree.Class): ModuleDefinition<LocatedEntry> | null {
	const decorator = commonDecorator(sourceCode, node.decorators, "Module");
	if (decorator === null) {
		return null;
	}

	const methods = staticFunctions(node).map((method) => methodMetadata(sourceCode, node, method));

	return {
		decorator: decoratorMetadata(sourceCode, decorator.arguments),
		dynamic: methods.flatMap((method) => method.metadata),
		dynamicResolved: node.superClass === null && methods.every((method) => method.resolved)
	};
}

function decoratorMetadata(sourceCode: SourceCode, args: readonly ESTree.Argument[]): ModuleMetadata<LocatedEntry> {
	const [argument] = args;
	if (argument === undefined || argument.type === "SpreadElement") {
		return unresolvedMetadata();
	}

	const options = unwrapExpression(argument);
	if (options.type !== "ObjectExpression") {
		return unresolvedMetadata();
	}

	return objectMetadata(sourceCode, options);
}
