import type { ConfiguredPlugin } from "@gabroberge/oxlint-plugin";
import { defineConfiguredPlugin } from "@gabroberge/oxlint-plugin";

import { noAppTokenLookupRule } from "./rules/no-app-token-lookup/no-app-token-lookup";
import { noDuplicateDecoratorsRule } from "./rules/no-duplicate-decorators/no-duplicate-decorators";
import { noDuplicateProviderTokenRule } from "./rules/no-duplicate-provider-token/no-duplicate-provider-token";
import { noDuplicateRoutesRule } from "./rules/no-duplicate-routes/no-duplicate-routes";
import { noForwardRefRule } from "./rules/no-forward-ref/no-forward-ref";
import { noManualFieldInstantiationRule } from "./rules/no-manual-field-instantiation/no-manual-field-instantiation";
import { noMismatchedFactoryInjectRule } from "./rules/no-mismatched-factory-inject/no-mismatched-factory-inject";
import { noMisplacedModuleMetadataRule } from "./rules/no-misplaced-module-metadata/no-misplaced-module-metadata";
import { noMultipleProviderRegistrationsRule } from "./rules/no-multiple-provider-registrations/no-multiple-provider-registrations";
import { noRedundantInjectRule } from "./rules/no-redundant-inject/no-redundant-inject";
import { noRequestScopeInSingletonHostRule } from "./rules/no-request-scope-in-singleton-host/no-request-scope-in-singleton-host";
import { noRequestScopedLifecycleHooksRule } from "./rules/no-request-scoped-lifecycle-hooks/no-request-scoped-lifecycle-hooks";
import { noResWithoutPassthroughRule } from "./rules/no-res-without-passthrough/no-res-without-passthrough";
import { noTypeOnlyInjectionRule } from "./rules/no-type-only-injection/no-type-only-injection";
import { noUninjectableParameterRule } from "./rules/no-uninjectable-parameter/no-uninjectable-parameter";
import { noUnknownRouteParamRule } from "./rules/no-unknown-route-param/no-unknown-route-param";
import { noUnprovidedInjectableRule } from "./rules/no-unprovided-injectable/no-unprovided-injectable";
import { noUnregisteredProviderExportsRule } from "./rules/no-unregistered-provider-exports/no-unregistered-provider-exports";
import { noUnwrappedForwardRefTypeRule } from "./rules/no-unwrapped-forward-ref-type/no-unwrapped-forward-ref-type";
import { orderedRoutesRule } from "./rules/ordered-routes/ordered-routes";
import { preferNoContentResponseRule } from "./rules/prefer-no-content-response/prefer-no-content-response";
import { requireInjectableDecoratorRule } from "./rules/require-injectable-decorator/require-injectable-decorator";
import { requireRouteGuardRule } from "./rules/require-route-guard/require-route-guard";
import { requireShutdownHooksRule } from "./rules/require-shutdown-hooks/require-shutdown-hooks";
import { requireTestingModuleCloseRule } from "./rules/require-testing-module-close/require-testing-module-close";
import { requireUploadedFileValidationRule } from "./rules/require-uploaded-file-validation/require-uploaded-file-validation";

const plugin: ConfiguredPlugin = defineConfiguredPlugin("nestjs", [
	noAppTokenLookupRule,
	noDuplicateDecoratorsRule,
	noDuplicateProviderTokenRule,
	noDuplicateRoutesRule,
	noForwardRefRule,
	noManualFieldInstantiationRule,
	noMismatchedFactoryInjectRule,
	noMisplacedModuleMetadataRule,
	noMultipleProviderRegistrationsRule,
	noRedundantInjectRule,
	noRequestScopeInSingletonHostRule,
	noRequestScopedLifecycleHooksRule,
	noResWithoutPassthroughRule,
	noTypeOnlyInjectionRule,
	noUninjectableParameterRule,
	noUnknownRouteParamRule,
	noUnprovidedInjectableRule,
	noUnregisteredProviderExportsRule,
	noUnwrappedForwardRefTypeRule,
	orderedRoutesRule,
	preferNoContentResponseRule,
	requireInjectableDecoratorRule,
	requireRouteGuardRule,
	requireShutdownHooksRule,
	requireTestingModuleCloseRule,
	requireUploadedFileValidationRule
]);

export default plugin;
