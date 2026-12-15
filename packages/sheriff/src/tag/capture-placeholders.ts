import { existingTagPlaceholder } from "../error";
import { placeholderNames } from "./placeholder-names";
import { placeholderPattern } from "./placeholder-pattern";

/**
 * Whether `pathFragment` matches `matcher`, recording the value of each of its placeholders in `placeholders`.
 *
 * Like Sheriff, the match is not anchored, and a placeholder already captured higher up is an error.
 */
export function capturePlaceholders(
	matcher: string,
	pathFragment: string,
	placeholders: Record<string, string>
): boolean {
	const match = new RegExp(matcher.replace(placeholderPattern(), "(.+)")).exec(pathFragment);

	if (match === null) {
		return false;
	}

	for (const [index, name] of placeholderNames(matcher).entries()) {
		if (name in placeholders) {
			throw existingTagPlaceholder(name);
		}

		placeholders[name] = match[index + 1] ?? "";
	}

	return true;
}
