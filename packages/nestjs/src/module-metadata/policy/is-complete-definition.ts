import type { ModuleDefinition } from "../model/module-definition";
import { fullMetadata } from "./full-metadata";
import { isCompleteList } from "./is-complete-list";

/**
 * Whether everything a module declares could be read: its static methods,
 * and each of the four arrays of its decorator and of the objects those
 * methods return. A module that is not complete has unreadable parts, and
 * the absence of a token from it means nothing.
 */
export function isCompleteDefinition(definition: ModuleDefinition): boolean {
	const metadata = fullMetadata(definition);

	return [metadata.controllers, metadata.exports, metadata.imports, metadata.providers].every((list) =>
		isCompleteList(list)
	);
}
