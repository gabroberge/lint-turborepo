import type { ConfiguredPlugin } from "@gabroberge/oxlint-plugin";
import { defineConfiguredPlugin } from "@gabroberge/oxlint-plugin";

import { orderedInjectionsRule } from "./rules/ordered-injections/ordered-injections";
import { orderedInputsRule } from "./rules/ordered-inputs/ordered-inputs";
import { preferImmutableResourceRule } from "./rules/prefer-immutable-resource/prefer-immutable-resource";
import { preferProtectedOutputsRule } from "./rules/prefer-protected-outputs/prefer-protected-outputs";
import { sortMetadataArraysRule } from "./rules/sort-metadata-arrays/sort-metadata-arrays";

const plugin: ConfiguredPlugin = defineConfiguredPlugin("angular", [
	orderedInjectionsRule,
	orderedInputsRule,
	preferImmutableResourceRule,
	preferProtectedOutputsRule,
	sortMetadataArraysRule
]);

export default plugin;
