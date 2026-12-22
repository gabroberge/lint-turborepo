import { utimesSync, writeFileSync } from "node:fs";

const LATER = 5000;

/**
 * Write `text` to `file` with a modification time a few seconds from now,
 * as a save a moment later would: a test that writes a file twice in the
 * same millisecond still changes its modification time.
 */
export function writeFileLater(file: string, text: string): void {
	writeFileSync(file, text);
	utimesSync(file, new Date(), new Date(Date.now() + LATER));
}
