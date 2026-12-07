import type { ConfiguredPlugin } from "@gabroberge/oxlint-plugin";
import { defineConfiguredPlugin } from "@gabroberge/oxlint-plugin";

import { noAnonymousReturnTypeRule } from "./rules/no-anonymous-return-type/no-anonymous-return-type";
import { preferTopLevelTypeImportsRule } from "./rules/prefer-top-level-type-imports/prefer-top-level-type-imports";
import { requireArraySpeciesRule } from "./rules/require-array-species/require-array-species";
import { sortExportsRule } from "./rules/sort-exports/sort-exports";

const plugin: ConfiguredPlugin = defineConfiguredPlugin("typescript", [
	noAnonymousReturnTypeRule,
	preferTopLevelTypeImportsRule,
	requireArraySpeciesRule,
	sortExportsRule
]);

export default plugin;
