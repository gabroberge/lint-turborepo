import { fileURLToPath } from "node:url";

/** One injectable class per form the rule reports or accepts, in `forms.ts`, and the services they name. */
export const fixtureDir: string = fileURLToPath(
	new URL("../../../../fixtures/no-type-only-injection", import.meta.url)
);
