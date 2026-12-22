import type { ModuleDefinition } from "../model/module-definition";

/**
 * A plain module definition whose declarations no longer carry their file,
 * as a reader of one file gives them: what a definition read from a program
 * is compared through with one read from the ESTree.
 */
export function withoutFiles(definition: ModuleDefinition): ModuleDefinition {
	const text = JSON.stringify(definition, (key, value: unknown) => {
		if (key === "file") {
			return undefined;
		}

		return value;
	});

	return JSON.parse(text) as ModuleDefinition;
}
