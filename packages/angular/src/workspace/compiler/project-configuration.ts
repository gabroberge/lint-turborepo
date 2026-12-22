import type { CompilerOptions } from "@angular/compiler-cli";

import { angularCompiler } from "./angular-compiler";
import { configurationErrors } from "./configuration-errors";

export interface ProjectConfiguration {
	/** The TypeScript options of the tsconfig file, with its `angularCompilerOptions`. */
	options: CompilerOptions;
	rootNames: string[];
}

/**
 * The configuration of the project of `tsconfig`, as Angular's compiler
 * reads it. Throws when the tsconfig file cannot be used: a rule that went
 * on without the project would report nothing, as if the code were clean.
 */
export function projectConfiguration(tsconfig: string): ProjectConfiguration {
	const { errors, options, rootNames } = angularCompiler().ngc.readConfiguration(tsconfig);
	const messages = configurationErrors(errors);

	if (messages.length > 0) {
		throw new Error(`The Angular project of ${tsconfig} cannot be read: ${messages.join(" ")}`);
	}

	return { options, rootNames };
}
