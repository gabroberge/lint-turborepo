import { returnedExpressions } from "@gabroberge/oxlint-estree";
import type { FunctionNode } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { DynamicMetadata } from "../model/dynamic-metadata";
import { returnedMetadata } from "../policy/returned-metadata";
import type { LocatedEntry } from "./located-entry";
import { objectMetadata } from "./object-metadata";
import { ownMetadataObject } from "./own-metadata-object";
import { returnsDynamicModule } from "./returns-dynamic-module";

/**
 * The module metadata a static method of `moduleClass` returns. A method
 * returns module metadata when it is annotated `DynamicModule` or
 * `Promise<DynamicModule>`, or when one of its returns is an object literal
 * with `module` set to the class. It is then resolved only when every one of
 * its returns is such an object. Any other method adds nothing.
 */
export function methodMetadata(
	sourceCode: SourceCode,
	moduleClass: ESTree.Class,
	method: FunctionNode
): DynamicMetadata<LocatedEntry> {
	const returned = returnedExpressions(method);
	const objects = returned.flatMap((expression) => {
		const object = ownMetadataObject(sourceCode, moduleClass, expression);
		if (object === null) {
			return [];
		}

		return [object];
	});

	return returnedMetadata(
		objects.map((object) => objectMetadata(sourceCode, object)),
		returned.length,
		returnsDynamicModule(method)
	);
}
