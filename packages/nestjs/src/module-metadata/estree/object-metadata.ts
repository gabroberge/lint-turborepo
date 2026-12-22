import { staticProperties } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { MetadataList } from "../model/metadata-list";
import type { ModuleMetadata } from "../model/module-metadata";
import { unresolvedMetadata } from "../policy/unresolved-metadata";
import type { LocatedEntry } from "./located-entry";
import { moduleEntryOf } from "./module-entry-of";
import { readList } from "./read-list";

/**
 * The four arrays of a module metadata object: the argument of `@Module`, or
 * an object a static method returns. A spread, a computed key, a method or
 * an accessor may set any of them, so all four are then unresolved.
 *
 * Resolves names in scope: call it while visiting.
 */
export function objectMetadata(sourceCode: SourceCode, object: ESTree.ObjectExpression): ModuleMetadata<LocatedEntry> {
	const properties = staticProperties(object);
	if (properties.length !== object.properties.length) {
		return unresolvedMetadata();
	}

	const list = (key: keyof ModuleMetadata): MetadataList<LocatedEntry> => {
		const property = properties.find((candidate) => candidate.key === key);

		return readList(property?.value, (element) => moduleEntryOf(sourceCode, element));
	};

	return {
		controllers: list("controllers"),
		exports: list("exports"),
		imports: list("imports"),
		providers: list("providers")
	};
}
