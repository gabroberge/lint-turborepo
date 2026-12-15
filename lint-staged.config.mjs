// @ts-check
import { join } from "node:path";

const oxlintFix = `node ${join(import.meta.dirname, "config/oxlint/fix.mjs")}`;

/**
 * @type {import("lint-staged").Configuration}
 */
export default {
	"**/*.md": "oxfmt --no-error-on-unmatched-pattern",
	"**/*.json": "oxfmt --no-error-on-unmatched-pattern",
	"**/*.ts": [oxlintFix, "oxfmt --no-error-on-unmatched-pattern", "tsc-files --noEmit -p tsconfig.eslint.json"]
};
