import { fileURLToPath } from "node:url";

/**
 * A Nest application on Express that posts a 64 KiB text file to each of its
 * upload routes and prints the status of the response. The protected routes
 * set their limit to 1 KiB.
 */
export const fixtureDir: string = fileURLToPath(
	new URL("../../../../fixtures/require-uploaded-file-validation", import.meta.url)
);
