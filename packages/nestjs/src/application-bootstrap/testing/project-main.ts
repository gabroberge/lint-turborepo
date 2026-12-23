import { fileURLToPath } from "node:url";

/**
 * The absolute path of the entry file of the `require-shutdown-hooks`
 * fixture project: it creates an application, passes it to
 * `setupHttpApplication()`, imported from another file of the project, and
 * starts it.
 */
export const projectMain: string = fileURLToPath(
	new URL("../../../fixtures/require-shutdown-hooks/project/src/main.ts", import.meta.url)
);
