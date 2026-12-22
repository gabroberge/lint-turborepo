import type { LocatedEntry } from "../estree/located-entry";
import type { ModuleDefinition } from "../model/module-definition";
import { plainMetadata } from "./plain-metadata";

/** A located module definition reduced to the model, without its nodes. */
export function plainDefinition(definition: ModuleDefinition<LocatedEntry>): ModuleDefinition {
	return {
		decorator: plainMetadata(definition.decorator),
		dynamic: definition.dynamic.map((metadata) => plainMetadata(metadata)),
		dynamicResolved: definition.dynamicResolved
	};
}
