import { lstatSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** The absolute paths of the directories directly inside `directory`, symlinks excluded. */
export function subdirectories(directory: string): string[] {
	return readdirSync(directory)
		.map((child) => join(directory, child))
		.filter((child) => lstatSync(child).isDirectory());
}
