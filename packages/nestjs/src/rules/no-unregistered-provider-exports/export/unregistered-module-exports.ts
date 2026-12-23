import type { ModuleDefinition, ModuleEntry, Reading } from "../../../module-metadata";
import { extendMetadata, fullMetadata } from "../../../module-metadata";
import { unregisteredExports } from "./unregistered-exports";

/**
 * The exports of a module class that it certainly neither provides nor
 * imports. Nest extends the metadata of `@Module` with the object a static
 * method returns, so an export of the decorator is looked up in the
 * decorator and in every returned object, and an export of a returned object
 * in that object and in the decorator. `reading` is how the definition was
 * read.
 */
export function unregisteredModuleExports<Entry extends ModuleEntry>(
	definition: ModuleDefinition<Entry>,
	reading: Reading
): Entry[] {
	const { decorator, dynamic } = definition;

	return [
		...unregisteredExports(decorator.exports, fullMetadata(definition), reading),
		...dynamic.flatMap((returned) =>
			unregisteredExports(returned.exports, extendMetadata(decorator, returned), reading)
		)
	];
}
