import type { TypeScriptProject } from "../resolution";
import { resolvePotentialTsPath } from "../tsconfig";
import type { ImportResolution } from "./import-resolution";

/**
 * Resolve `moduleName`, imported from `file`, as Sheriff does: path aliases first, then TypeScript.
 *
 * A project file outside the project root is an error, as in Sheriff.
 */
export function resolveImport(file: string, moduleName: string, project: TypeScriptProject): ImportResolution {
	const aliased = resolvePotentialTsPath(moduleName, project.paths, (mapped) => project.resolveModule(mapped, file));

	if (aliased !== undefined) {
		return { kind: "project", path: aliased };
	}

	const resolved = project.resolveModule(moduleName, file).resolvedModule;
	if (resolved === undefined) {
		return { kind: "unresolvable" };
	}

	if (resolved.isExternalLibraryImport === true) {
		return { kind: "external" };
	}

	if (!resolved.resolvedFileName.startsWith(project.rootDirectory)) {
		throw new Error(`${resolved.resolvedFileName} is outside of root ${project.rootDirectory}`);
	}

	return { kind: "project", path: resolved.resolvedFileName };
}
