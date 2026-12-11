import type { ConfiguredPlugin } from "@gabroberge/oxlint-plugin";
import { defineConfiguredPlugin } from "@gabroberge/oxlint-plugin";

import { preferImmutableResourceRule } from "./rules/prefer-immutable-resource/prefer-immutable-resource";
import { preferProtectedOutputsRule } from "./rules/prefer-protected-outputs/prefer-protected-outputs";
import { sortMetadataArraysRule } from "./rules/sort-metadata-arrays/sort-metadata-arrays";

const plugin: ConfiguredPlugin = defineConfiguredPlugin("angular", [
	preferImmutableResourceRule,
	preferProtectedOutputsRule,
	sortMetadataArraysRule
]);

export default plugin;
