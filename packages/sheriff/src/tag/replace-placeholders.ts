import { invalidPlaceholder } from "../error";
import { placeholderPattern } from "./placeholder-pattern";

/** `tag` with each `<name>` replaced by its captured value. A placeholder nothing captured is an error. */
export function replacePlaceholders(
	tag: string,
	placeholders: Readonly<Record<string, string>>,
	moduleDirectory: string
): string {
	let replaced = tag;

	for (const [name, value] of Object.entries(placeholders)) {
		replaced = replaced.replace(new RegExp(`<${name}>`, "g"), value);
	}

	const [unavailable] = replaced.match(placeholderPattern()) ?? [];

	if (unavailable !== undefined) {
		throw invalidPlaceholder(unavailable, moduleDirectory);
	}

	return replaced;
}
