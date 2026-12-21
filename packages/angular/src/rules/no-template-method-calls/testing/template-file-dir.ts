import { join } from "node:path";

import { fixtureDir } from "./fixture-dir";

/** The typed fixture project of template files: components that name `.html` files next to them in `templateUrl`. */
export const templateFileDir: string = join(fixtureDir, "template-file");
