import { defaultIgnoreFileExtensions } from "./default-ignore-file-extensions";
import { normalizedExtensions } from "./normalized-extensions";
import type { IgnoreFileExtensions } from "./sheriff-config";

/** The extensions to ignore: the defaults, a list replacing them, or a function deriving the list from them. */
export function ignoredExtensions(setting: IgnoreFileExtensions | undefined): string[] {
	const defaults = [...defaultIgnoreFileExtensions];

	if (setting === undefined) {
		return defaults;
	}

	if (typeof setting === "function") {
		return normalizedExtensions(setting(defaults));
	}

	return normalizedExtensions(setting);
}
