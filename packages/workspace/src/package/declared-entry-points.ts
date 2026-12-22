const ENTRY_FIELDS = ["main", "module", "types", "typings"];
const SCRIPT = /\.[cm]?[jt]sx?$/u;

/**
 * The script files a package manifest declares as its entry points, as it
 * writes them: `main`, `module`, `types`, `typings`, and every target of
 * `exports`, whatever its subpath and its conditions. A target that is not a
 * script, such as `./package.json`, is left out. `null` when the manifest is
 * not an object, or when a target is a pattern, which names no file.
 */
export function declaredEntryPoints(manifest: unknown): string[] | null {
	if (!isRecord(manifest)) {
		return null;
	}

	const { exports: exported } = manifest;
	const targets = [...ENTRY_FIELDS.map((field) => manifest[field]), ...exportTargets(exported)]
		.filter((target) => typeof target === "string")
		.filter((target) => SCRIPT.test(target));
	if (targets.some((target) => target.includes("*"))) {
		return null;
	}

	return [...new Set(targets)];
}

function exportTargets(exported: unknown): unknown[] {
	if (Array.isArray(exported)) {
		return exported.flatMap((item: unknown) => exportTargets(item));
	}

	if (isRecord(exported)) {
		return Object.values(exported).flatMap((value) => exportTargets(value));
	}

	return [exported];
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
