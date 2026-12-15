/** The directory alias targets are relative to, below the config's directory: its `baseUrl`, or the directory itself. */
export function aliasBase(baseUrl: string | undefined): string {
	if (baseUrl === undefined || baseUrl === "") {
		return "./";
	}

	return baseUrl;
}
