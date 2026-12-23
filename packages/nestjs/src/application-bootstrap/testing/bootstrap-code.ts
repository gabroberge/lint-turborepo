/** The lines of a function that stores what `value()` gives in `app`, then runs `body`. */
export function bootstrapCode(...body: string[]): string[] {
	return [
		"async function bootstrap() {",
		"	const app = await value();",
		...body.map((line) => `	${line}`),
		"}"
	];
}
