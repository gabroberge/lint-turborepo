/** English collation, so `api` comes before `Router` whatever the locale of the machine. */
export function compareEnglish(left: string, right: string): number {
	return left.localeCompare(right, "en");
}
