import { placeholderPattern } from "./placeholder-pattern";

/** The names of the `<name>` placeholders in `matcher`, in order. */
export function placeholderNames(matcher: string): string[] {
	return (matcher.match(placeholderPattern()) ?? []).map((placeholder) => placeholder.slice(1, -1));
}
