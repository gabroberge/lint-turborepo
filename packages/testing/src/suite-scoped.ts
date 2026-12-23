interface Held<Value> {
	value: Value;
}

const releases = new Set<() => void>();

/** Drops every value `suiteScoped` holds: each is created again when it is next asked for. */
export function releaseSuiteScoped(): void {
	for (const release of releases) {
		release();
	}

	releases.clear();
}

/**
 * What `create` gives, created when it is first asked for and kept until
 * `releaseSuiteScoped` runs. With a Vitest setup file that releases after
 * each spec file, a costly value is shared by the tests of a spec file and
 * does not outlive it in a worker that keeps its modules.
 */
export function suiteScoped<Value>(create: () => Value): () => Value {
	let held: Held<Value> | undefined;

	return () => {
		if (held === undefined) {
			held = { value: create() };
			releases.add(() => {
				held = undefined;
			});
		}

		return held.value;
	};
}
