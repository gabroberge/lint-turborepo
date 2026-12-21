import { fileURLToPath } from "node:url";

/** The typed fixture project: a `tsconfig.json`, a component file and `.html` templates. */
export const fixtureDir: string = fileURLToPath(
	new URL("../../../../fixtures/no-template-method-calls", import.meta.url)
);
