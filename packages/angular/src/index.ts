import type { ConfiguredPlugin, PluginConfigs, Preset } from "@gabroberge/oxlint-plugin";
import { configFor, defineConfiguredPlugin } from "@gabroberge/oxlint-plugin";

import { noAsyncPipeRule } from "./rules/no-async-pipe/no-async-pipe";
import { noDeprecatedTemplateApiRule } from "./rules/no-deprecated-template-api/no-deprecated-template-api";
import { noImpurePipesRule } from "./rules/no-impure-pipes/no-impure-pipes";
import { noMissingDirectiveImportsRule } from "./rules/no-missing-directive-imports/no-missing-directive-imports";
import { noNonReactiveTemplateReadsRule } from "./rules/no-non-reactive-template-reads/no-non-reactive-template-reads";
import { noShadowedTemplateMembersRule } from "./rules/no-shadowed-template-members/no-shadowed-template-members";
import { noSignalWritesInRenderingContextRule } from "./rules/no-signal-writes-in-rendering-context/no-signal-writes-in-rendering-context";
import { noTemplateMethodCallsRule } from "./rules/no-template-method-calls/no-template-method-calls";
import { noUnnecessaryTemplateConditionRule } from "./rules/no-unnecessary-template-condition/no-unnecessary-template-condition";
import { noUnnecessaryTemplateTypeAssertionRule } from "./rules/no-unnecessary-template-type-assertion/no-unnecessary-template-type-assertion";
import { noUnsafeTemplateArgumentRule } from "./rules/no-unsafe-template-argument/no-unsafe-template-argument";
import { noUnsafeTemplateAssignmentRule } from "./rules/no-unsafe-template-assignment/no-unsafe-template-assignment";
import { noUnsafeTemplateCallRule } from "./rules/no-unsafe-template-call/no-unsafe-template-call";
import { noUnsafeTemplateMemberAccessRule } from "./rules/no-unsafe-template-member-access/no-unsafe-template-member-access";
import { noUnstableTrackExpressionRule } from "./rules/no-unstable-track-expression/no-unstable-track-expression";
import { noUnusedComponentMembersRule } from "./rules/no-unused-component-members/no-unused-component-members";
import { noUnwrappedTemplateAsyncValuesRule } from "./rules/no-unwrapped-template-async-values/no-unwrapped-template-async-values";
import { orderedComputedsRule } from "./rules/ordered-computeds/ordered-computeds";
import { orderedInjectionsRule } from "./rules/ordered-injections/ordered-injections";
import { orderedInputsRule } from "./rules/ordered-inputs/ordered-inputs";
import { orderedLinkedSignalsRule } from "./rules/ordered-linked-signals/ordered-linked-signals";
import { orderedOutputsRule } from "./rules/ordered-outputs/ordered-outputs";
import { orderedQueriesRule } from "./rules/ordered-queries/ordered-queries";
import { orderedSignalsRule } from "./rules/ordered-signals/ordered-signals";
import { preferExhaustiveTemplateSwitchRule } from "./rules/prefer-exhaustive-template-switch/prefer-exhaustive-template-switch";
import { preferImmutableResourceRule } from "./rules/prefer-immutable-resource/prefer-immutable-resource";
import { preferProtectedOutputsRule } from "./rules/prefer-protected-outputs/prefer-protected-outputs";
import { preferProtectedTemplateMembersRule } from "./rules/prefer-protected-template-members/prefer-protected-template-members";
import { restrictTemplateInterpolationRule } from "./rules/restrict-template-interpolation/restrict-template-interpolation";
import { restrictTemplatePlusOperandsRule } from "./rules/restrict-template-plus-operands/restrict-template-plus-operands";
import { sortMetadataArraysRule } from "./rules/sort-metadata-arrays/sort-metadata-arrays";
import { strictBooleanTemplateExpressionsRule } from "./rules/strict-boolean-template-expressions/strict-boolean-template-expressions";

export interface AngularPlugin extends ConfiguredPlugin {
	configs: PluginConfigs & {
		/** The rules that lint template files, for the config of the `.html` files. */
		templates: Preset;
	};
}

const configuredPlugin = defineConfiguredPlugin("angular", [
	noAsyncPipeRule,
	noDeprecatedTemplateApiRule,
	noImpurePipesRule,
	noMissingDirectiveImportsRule,
	noNonReactiveTemplateReadsRule,
	noShadowedTemplateMembersRule,
	noSignalWritesInRenderingContextRule,
	noTemplateMethodCallsRule,
	noUnstableTrackExpressionRule,
	noUnusedComponentMembersRule,
	noUnnecessaryTemplateTypeAssertionRule,
	noUnwrappedTemplateAsyncValuesRule,
	noUnsafeTemplateArgumentRule,
	noUnsafeTemplateAssignmentRule,
	noUnsafeTemplateCallRule,
	noUnsafeTemplateMemberAccessRule,
	noUnnecessaryTemplateConditionRule,
	orderedComputedsRule,
	orderedInjectionsRule,
	orderedInputsRule,
	orderedLinkedSignalsRule,
	orderedOutputsRule,
	orderedQueriesRule,
	orderedSignalsRule,
	preferExhaustiveTemplateSwitchRule,
	preferImmutableResourceRule,
	preferProtectedOutputsRule,
	preferProtectedTemplateMembersRule,
	restrictTemplateInterpolationRule,
	restrictTemplatePlusOperandsRule,
	sortMetadataArraysRule,
	strictBooleanTemplateExpressionsRule
]);

const plugin: AngularPlugin = Object.assign(configuredPlugin, {
	configs: {
		...configuredPlugin.configs,
		templates: configFor("angular", configuredPlugin, [
			noAsyncPipeRule,
			noDeprecatedTemplateApiRule,
			noImpurePipesRule,
			noMissingDirectiveImportsRule,
			noNonReactiveTemplateReadsRule,
			noShadowedTemplateMembersRule,
			noSignalWritesInRenderingContextRule,
			noTemplateMethodCallsRule,
			noUnstableTrackExpressionRule,
			preferExhaustiveTemplateSwitchRule,
			noUnnecessaryTemplateTypeAssertionRule,
			noUnwrappedTemplateAsyncValuesRule,
			noUnsafeTemplateArgumentRule,
			noUnsafeTemplateAssignmentRule,
			noUnsafeTemplateCallRule,
			noUnsafeTemplateMemberAccessRule,
			restrictTemplateInterpolationRule,
			restrictTemplatePlusOperandsRule,
			noUnnecessaryTemplateConditionRule,
			strictBooleanTemplateExpressionsRule
		])
	}
});

export default plugin;
