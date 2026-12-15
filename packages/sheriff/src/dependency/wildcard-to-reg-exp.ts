/** A regular expression matching the whole of `wildcard`, where `*` stands for any text. */
export function wildcardToRegExp(wildcard: string): RegExp {
	const escaped = wildcard.split("*").map((part) => part.replace(/([.*+?^=!:${}()|[\]/\\])/g, "\\$1"));

	return new RegExp(`^${escaped.join(".*")}$`);
}
