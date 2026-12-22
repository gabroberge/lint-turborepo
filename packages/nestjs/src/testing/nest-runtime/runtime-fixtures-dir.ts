import { join } from "node:path";

import { packageRoot } from "../package-root";

/**
 * The fixtures the specs of this folder compile and run: `greeter`, a Nest
 * application that prints a greeting, and `failing`, a `main.ts` that throws.
 */
export const runtimeFixturesDir: string = join(packageRoot, "fixtures/nest-runtime");
