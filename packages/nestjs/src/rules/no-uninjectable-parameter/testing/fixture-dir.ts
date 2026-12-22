import { join } from "node:path";

import { packageRoot } from "../../../testing/package-root";

/**
 * The fixtures of the rule: `emitted`, one injectable class per annotation
 * form in `forms.ts`, and three TypeScript projects that differ by their
 * decorator options: `enabled`, `disabled` and `unset`.
 */
export const fixtureDir: string = join(packageRoot, "fixtures/no-uninjectable-parameter");
