/** A null text (an interpolated template) stays non-comparable instead of encoding as the `null` key. */
export function stringKey(text: string | null): string | null {
	if (text === null) {
		return null;
	}

	return JSON.stringify(text);
}
