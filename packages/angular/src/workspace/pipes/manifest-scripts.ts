const SCRIPT = /\.[cm]?js$/u;

/**
 * The JavaScript files a `package.json` names, wherever it names them:
 * `main`, `module` or the conditions of `exports`. A pattern, such as
 * `./locales/*.js`, names no file.
 */
export function manifestScripts(manifest: unknown): string[] {
	if (typeof manifest === "string") {
		if (SCRIPT.test(manifest) && !manifest.includes("*")) {
			return [manifest];
		}

		return [];
	}

	if (typeof manifest !== "object" || manifest === null) {
		return [];
	}

	return Object.values(manifest).flatMap((value) => manifestScripts(value));
}
