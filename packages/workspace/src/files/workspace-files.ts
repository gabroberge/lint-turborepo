import { diskModifications } from "./disk-modifications";
import { MISSING } from "./modification-time";
import { readText } from "./read-text";
import { unsavedBuffers } from "./unsaved-buffers";

export interface WorkspaceFiles {
	/** Whether `file` was on disk when its modification time was last read. */
	exists: (file: string) => boolean;
	/**
	 * Take `text` as the content ESLint lints for `file`. When it differs
	 * from the file on disk, it is an unsaved buffer, and it replaces the
	 * file until the file changes on disk or is linted again.
	 */
	lint: (file: string, text: string) => void;
	/**
	 * Drop every unsaved buffer and every modification time read: each file
	 * is then what it is on disk, read there the next time it is asked for.
	 */
	reset: () => void;
	/** A value that changes whenever the text of `file` may have changed. */
	stamp: (file: string) => string;
	/** The text of `file`: its unsaved buffer, or else the file on disk. `undefined` when there is neither. */
	text: (file: string) => string | undefined;
}

/**
 * The files of a workspace, as ESLint and the disk give them. ESLint only
 * says what it lints, so a change on disk is seen by its modification time,
 * read at most once per `diskCheckInterval` milliseconds for each file.
 */
export function workspaceFiles(diskCheckInterval: number): WorkspaceFiles {
	const disk = diskModifications(diskCheckInterval);
	const buffers = unsavedBuffers();

	return {
		exists: (file) => disk.last(file) !== MISSING,
		lint(file, text) {
			const modified = disk.check(file);

			if (readText(file) === text) {
				buffers.drop(file);

				return;
			}

			buffers.keep(file, text, modified);
		},
		reset() {
			buffers.clear();
			disk.clear();
		},
		stamp(file) {
			const modified = disk.last(file);
			const buffer = buffers.current(file, modified);
			if (buffer !== undefined) {
				return `buffer:${String(buffer.revision)}`;
			}

			return `disk:${String(modified)}`;
		},
		text(file) {
			return buffers.current(file, disk.last(file))?.text ?? readText(file);
		}
	};
}
