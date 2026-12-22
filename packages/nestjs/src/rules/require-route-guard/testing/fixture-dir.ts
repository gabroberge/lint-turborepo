import { fileURLToPath } from "node:url";

/**
 * A Nest application on Express that sends a GET request to each of its
 * routes and prints the status of the response. Its only guard refuses every
 * request, so a guarded route answers 403.
 */
export const fixtureDir: string = fileURLToPath(new URL("../../../../fixtures/require-route-guard", import.meta.url));
