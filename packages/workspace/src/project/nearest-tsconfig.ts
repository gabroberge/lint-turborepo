import { nearestFile } from "../files/nearest-file";

/** The `tsconfig.json` of `directory`, or else of the nearest directory above it that has one. `null` when none has. */
export function nearestTsconfig(directory: string): string | null {
	return nearestFile(directory, "tsconfig.json");
}
