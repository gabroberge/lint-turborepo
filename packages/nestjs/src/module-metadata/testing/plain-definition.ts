import type { ModuleDefinition } from "../model/module-definition";
import { plainMetadata } from "./plain-metadata";

/** A module definition of any reader reduced to the model, without what the reader adds to its entries. */
export function plainDefinition(definition: ModuleDefinition): ModuleDefinition {
	return {
		decorator: plainMetadata(definition.decorator),
		dynamic: definition.dynamic.map((metadata) => plainMetadata(metadata)),
		dynamicResolved: definition.dynamicResolved
	};
}
