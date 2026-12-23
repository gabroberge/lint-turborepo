import type { CompilerOptions } from "typescript";

/**
 * What the compiler options of a project establish of decorator metadata:
 * - `emitted`: `emitDecoratorMetadata` and `experimentalDecorators` are both
 *   enabled, so `tsc` emits the types of decorated signatures;
 * - `disabled`: `emitDecoratorMetadata` is set to `false`, so nothing is
 *   injected by type;
 * - `unknown`: the options do not say. Another compiler, with its own
 *   configuration, may emit the metadata.
 */
export type MetadataEmission = "disabled" | "emitted" | "unknown";

export function metadataEmission(options: CompilerOptions): MetadataEmission {
	if (options.emitDecoratorMetadata === false) {
		return "disabled";
	}

	if (options.emitDecoratorMetadata === true && options.experimentalDecorators === true) {
		return "emitted";
	}

	return "unknown";
}
