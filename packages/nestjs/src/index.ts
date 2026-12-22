import type { ConfiguredPlugin } from "@gabroberge/oxlint-plugin";
import { defineConfiguredPlugin } from "@gabroberge/oxlint-plugin";

import { noManualFieldInstantiationRule } from "./rules/no-manual-field-instantiation/no-manual-field-instantiation";
import { noTypeOnlyInjectionRule } from "./rules/no-type-only-injection/no-type-only-injection";
import { noUnknownRouteParamRule } from "./rules/no-unknown-route-param/no-unknown-route-param";
import { orderedRoutesRule } from "./rules/ordered-routes/ordered-routes";

const plugin: ConfiguredPlugin = defineConfiguredPlugin("nestjs", [
	noManualFieldInstantiationRule,
	noTypeOnlyInjectionRule,
	noUnknownRouteParamRule,
	orderedRoutesRule
]);

export default plugin;
