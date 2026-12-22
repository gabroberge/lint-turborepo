export interface StampedReads<Value> {
	/** Forget what was read from the files whose stamp changed since, and give it by file. */
	forgetChanged: () => Map<string, Value>;
	get: (file: string) => Value | undefined;
	/** Remember `value` as read from `file`, with the stamp the file has now. */
	set: (file: string, value: Value) => void;
}

interface StampedRead<Value> {
	stamp: string;
	value: Value;
}

/** What was read from files, each kept until `stamp` gives its file another value. */
export function stampedReads<Value>(stamp: (file: string) => string): StampedReads<Value> {
	const reads = new Map<string, StampedRead<Value>>();

	return {
		forgetChanged() {
			const forgotten = new Map<string, Value>();

			for (const [file, read] of reads) {
				if (stamp(file) !== read.stamp) {
					forgotten.set(file, read.value);
					reads.delete(file);
				}
			}

			return forgotten;
		},
		get(file) {
			return reads.get(file)?.value;
		},
		set(file, value) {
			reads.set(file, { stamp: stamp(file), value });
		}
	};
}
