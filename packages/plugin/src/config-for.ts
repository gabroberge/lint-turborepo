import type { Plugin } from "@oxlint/plugins";

import type { Preset } from "./configured-plugin";
import type { PluginRule } from "./plugin-rule";

/** A preset that registers `plugin` under `pluginName` and turns on `pluginRules` at their `defaultSeverity`. */
export function configFor(pluginName: string, plugin: Plugin, pluginRules: readonly PluginRule[]): Preset {
	return {
		plugins: { [pluginName]: plugin },
		rules: Object.fromEntries(pluginRules.map((rule) => [`${pluginName}/${rule.name}`, rule.defaultSeverity]))
	};
}
