import { fileURLToPath } from "node:url";

/**
 * The fixtures of the rule. The directory itself is a Nest application on
 * Express that sends a GET request to each of its routes and prints the
 * status of the response; its only guard refuses every request, so a guarded
 * route answers 403. `global` is another one, which starts an application
 * per way of registering a global guard. `project` is a TypeScript project
 * of several applications, and `monorepo` one of two applications that share
 * a library.
 */
export const fixtureDir: string = fileURLToPath(new URL("../../../../fixtures/require-route-guard", import.meta.url));
