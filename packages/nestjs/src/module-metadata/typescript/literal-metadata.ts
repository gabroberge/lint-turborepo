import { staticProperties } from "@gabroberge/typescript-ast";
import type { ObjectLiteralExpression } from "typescript";

import type { MetadataList } from "../model/metadata-list";
import type { ModuleMetadata } from "../model/module-metadata";
import { unresolvedMetadata } from "../policy/unresolved-metadata";
import { elementEntry } from "./element-entry";
import { elementList } from "./element-list";
import type { ProgramReader } from "./program-reader";
import type { SourcedEntry } from "./sourced-entry";

/**
 * The four arrays of a module metadata object of a TypeScript program, the
 * counterpart of `objectMetadata`. A spread, a computed key, a method or an
 * accessor may set any of them, so all four are then unresolved.
 */
export function literalMetadata(reader: ProgramReader, object: ObjectLiteralExpression): ModuleMetadata<SourcedEntry> {
	const properties = staticProperties(reader.ts, object);
	if (properties.length !== object.properties.length) {
		return unresolvedMetadata();
	}

	const list = (key: keyof ModuleMetadata): MetadataList<SourcedEntry> => {
		const property = properties.find((candidate) => candidate.key === key);

		return elementList(reader, property?.value, (element) => elementEntry(reader, element));
	};

	return {
		controllers: list("controllers"),
		exports: list("exports"),
		imports: list("imports"),
		providers: list("providers")
	};
}
