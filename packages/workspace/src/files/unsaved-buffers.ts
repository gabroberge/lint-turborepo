export interface UnsavedBuffer {
	/** A number no other buffer kept here has. */
	revision: number;
	text: string;
}

export interface UnsavedBuffers {
	/** Drop every buffer. */
	clear: () => void;
	/**
	 * The buffer of `file`, as long as the file is still as `modified` says
	 * it was when the buffer was kept. Once the file changed on disk, the
	 * disk wins and the buffer is dropped.
	 */
	current: (file: string, modified: number) => UnsavedBuffer | undefined;
	drop: (file: string) => void;
	/** Keep `text` as the buffer of `file`, last modified on disk at `modified`. The same text keeps its revision. */
	keep: (file: string, text: string, modified: number) => void;
}

interface KeptBuffer extends UnsavedBuffer {
	modified: number;
}

/** The texts an editor holds for files it has not saved. */
export function unsavedBuffers(): UnsavedBuffers {
	const buffers = new Map<string, KeptBuffer>();
	let revisions = 0;

	return {
		clear() {
			buffers.clear();
		},
		current(file, modified) {
			const buffer = buffers.get(file);
			if (buffer !== undefined && buffer.modified !== modified) {
				buffers.delete(file);

				return undefined;
			}

			return buffer;
		},
		drop(file) {
			buffers.delete(file);
		},
		keep(file, text, modified) {
			const buffer = buffers.get(file);
			if (buffer?.text === text) {
				buffer.modified = modified;

				return;
			}

			revisions += 1;
			buffers.set(file, { modified, revision: revisions, text });
		}
	};
}
