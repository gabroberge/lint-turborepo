import type { ConfiguredPlugin } from "@gabroberge/oxlint-plugin";
import { defineConfiguredPlugin } from "@gabroberge/oxlint-plugin";

import { noTemplateMethodCallsRule } from "./rules/no-template-method-calls/no-template-method-calls";
import { orderedComputedsRule } from "./rules/ordered-computeds/ordered-computeds";
import { orderedInjectionsRule } from "./rules/ordered-injections/ordered-injections";
import { orderedInputsRule } from "./rules/ordered-inputs/ordered-inputs";
import { orderedLinkedSignalsRule } from "./rules/ordered-linked-signals/ordered-linked-signals";
import { orderedOutputsRule } from "./rules/ordered-outputs/ordered-outputs";
import { orderedQueriesRule } from "./rules/ordered-queries/ordered-queries";
import { orderedSignalsRule } from "./rules/ordered-signals/ordered-signals";
import { preferImmutableResourceRule } from "./rules/prefer-immutable-resource/prefer-immutable-resource";
import { preferProtectedOutputsRule } from "./rules/prefer-protected-outputs/prefer-protected-outputs";
import { sortMetadataArraysRule } from "./rules/sort-metadata-arrays/sort-metadata-arrays";

const plugin: ConfiguredPlugin = defineConfiguredPlugin("angular", [
	noTemplateMethodCallsRule,
	orderedComputedsRule,
	orderedInjectionsRule,
	orderedInputsRule,
	orderedLinkedSignalsRule,
	orderedOutputsRule,
	orderedQueriesRule,
	orderedSignalsRule,
	preferImmutableResourceRule,
	preferProtectedOutputsRule,
	sortMetadataArraysRule
]);

export default plugin;
