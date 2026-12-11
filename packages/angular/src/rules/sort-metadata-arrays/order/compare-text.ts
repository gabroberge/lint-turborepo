/** Code unit order, so `DModule` comes before `aModule` whatever the locale. */
export function compareText(left: string, right: string): number {
	if (left < right) {
		return -1;
	}

	if (left > right) {
		return 1;
	}

	return 0;
}
