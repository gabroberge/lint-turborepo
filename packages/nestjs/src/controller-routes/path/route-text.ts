const SEPARATOR = "/";

/** The route `path` under `prefix`, as shown in a message: `users/:id`, and `/` for the root. */
export function routeText(prefix: string, path: string): string {
	const segments = [prefix, path].flatMap((part) => part.split(SEPARATOR)).filter((segment) => segment !== "");
	if (segments.length === 0) {
		return SEPARATOR;
	}

	return segments.join(SEPARATOR);
}
