import { returnedExpressions } from "@gabroberge/typescript-ast";
import type { ClassDeclaration, FunctionLikeDeclaration } from "typescript";

import type { DynamicMetadata } from "../model/dynamic-metadata";
import { returnedMetadata } from "../policy/returned-metadata";
import { declaresDynamicModule } from "./declares-dynamic-module";
import { literalMetadata } from "./literal-metadata";
import { ownLiteral } from "./own-literal";
import type { ProgramReader } from "./program-reader";
import type { SourcedEntry } from "./sourced-entry";

/**
 * The module metadata a static method of `moduleClass` returns in a
 * TypeScript program, the counterpart of `methodMetadata`: one metadata per
 * returned object literal with `module` set to the class.
 */
export function staticMethodMetadata(
	reader: ProgramReader,
	moduleClass: ClassDeclaration,
	method: FunctionLikeDeclaration
): DynamicMetadata<SourcedEntry> {
	const returned = returnedExpressions(reader.ts, method);
	const objects = returned.flatMap((expression) => {
		const object = ownLiteral(reader, moduleClass, expression);
		if (object === null) {
			return [];
		}

		return [object];
	});

	return returnedMetadata(
		objects.map((object) => literalMetadata(reader, object)),
		returned.length,
		declaresDynamicModule(reader.ts, method)
	);
}
