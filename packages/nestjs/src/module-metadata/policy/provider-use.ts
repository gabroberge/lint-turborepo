export type ProviderUse = "useClass" | "useExisting" | "useFactory" | "useValue";

const USES: readonly ProviderUse[] = ["useClass", "useExisting", "useFactory", "useValue"];

/**
 * How a provider object with these property keys supplies its token: the one
 * of `useClass`, `useExisting`, `useFactory` and `useValue` it has. `null`
 * when it has none of them or several, which is not a provider that can be
 * read.
 */
export function providerUse(keys: readonly string[]): ProviderUse | null {
	const [use, ...others] = keys.flatMap((key) => USES.filter((candidate) => candidate === key));
	if (use === undefined || others.length > 0) {
		return null;
	}

	return use;
}
