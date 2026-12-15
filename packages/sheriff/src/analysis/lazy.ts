type Outcome<T> = { error: unknown } | { value: T };

/**
 * A getter that computes the value on first call and returns it from then on.
 *
 * A thrown error is remembered too and thrown again on every call, so a failing step is not retried.
 */
export function lazy<T>(compute: () => T): () => T {
	let outcome: Outcome<T> | undefined = undefined;

	return () => {
		if (outcome === undefined) {
			try {
				outcome = { value: compute() };
			} catch (error) {
				outcome = { error };
			}
		}

		if ("error" in outcome) {
			throw outcome.error;
		}

		return outcome.value;
	};
}
