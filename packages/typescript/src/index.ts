import type { ConfiguredPlugin } from "@gabroberge/oxlint-plugin";
import { defineConfiguredPlugin } from "@gabroberge/oxlint-plugin";

import { noAnonymousDeclarationTypeRule } from "./rules/no-anonymous-declaration-type/no-anonymous-declaration-type";
import { noAnonymousParameterTypeRule } from "./rules/no-anonymous-parameter-type/no-anonymous-parameter-type";
import { noAnonymousReturnTypeRule } from "./rules/no-anonymous-return-type/no-anonymous-return-type";
import { noAnonymousTypeArgumentRule } from "./rules/no-anonymous-type-argument/no-anonymous-type-argument";
import { noConditionalReassignmentRule } from "./rules/no-conditional-reassignment/no-conditional-reassignment";
import { preferTopLevelTypeImportsRule } from "./rules/prefer-top-level-type-imports/prefer-top-level-type-imports";
import { requireArraySpeciesRule } from "./rules/require-array-species/require-array-species";
import { sortExportsRule } from "./rules/sort-exports/sort-exports";

const plugin: ConfiguredPlugin = defineConfiguredPlugin("typescript", [
	noAnonymousDeclarationTypeRule,
	noAnonymousParameterTypeRule,
	noAnonymousReturnTypeRule,
	noAnonymousTypeArgumentRule,
	noConditionalReassignmentRule,
	preferTopLevelTypeImportsRule,
	requireArraySpeciesRule,
	sortExportsRule
]);

export default plugin;
