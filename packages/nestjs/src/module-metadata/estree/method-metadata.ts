import { returnedExpressions } from "@gabroberge/oxlint-estree";
import type { FunctionNode } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { DynamicMetadata } from "./dynamic-metadata";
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
): DynamicMetadata {
	const returned = returnedExpressions(method);
	const objects = returned.flatMap((expression) => {
		const object = ownMetadataObject(sourceCode, moduleClass, expression);
		if (object === null) {
			return [];
		}

		return [object];
	});

	const metadata = objects.map((object) => objectMetadata(sourceCode, object));
	if (objects.length === 0 && !returnsDynamicModule(method)) {
		return { metadata, resolved: true };
	}

	return { metadata, resolved: objects.length === returned.length };
}
