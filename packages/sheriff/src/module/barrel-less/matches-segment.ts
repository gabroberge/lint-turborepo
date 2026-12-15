// What a `*` may match: Sheriff's folder characters, which exclude digits and dots.
const folderCharacters = "[a-zA-Z-_]";

/** Whether a directory name matches one segment of a module pattern, literally or with `*` wildcards. */
export function matchesSegment(pattern: string, segment: string): boolean {
	if (pattern === "*" || pattern === segment) {
		return true;
	}

	if (!pattern.includes("*")) {
		return false;
	}

	return new RegExp(`^${pattern.replace(/\*/g, `${folderCharacters}*`)}$`).test(segment);
}
