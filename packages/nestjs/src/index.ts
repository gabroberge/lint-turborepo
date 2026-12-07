import type { ConfiguredPlugin } from "@gabroberge/oxlint-plugin";
import { defineConfiguredPlugin } from "@gabroberge/oxlint-plugin";

import { noManualFieldInstantiationRule } from "./rules/no-manual-field-instantiation/no-manual-field-instantiation";
import { orderedRoutesRule } from "./rules/ordered-routes/ordered-routes";

const plugin: ConfiguredPlugin = defineConfiguredPlugin("nestjs", [noManualFieldInstantiationRule, orderedRoutesRule]);

export default plugin;
