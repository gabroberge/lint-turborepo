import type { ConfiguredPlugin } from "@gabroberge/oxlint-plugin";
import { defineConfiguredPlugin } from "@gabroberge/oxlint-plugin";

import { deepImportRule } from "./rules/deep-import/deep-import";
import { dependencyRule } from "./rules/dependency-rule/dependency-rule";
import { encapsulationRule } from "./rules/encapsulation/encapsulation";

export type {
	DependencyCheckContext,
	DependencyRulesConfig,
	IgnoreFileExtensions,
	MatcherContext,
	ModuleConfig,
	RuleMatcher,
	RuleMatcherContext,
	RuleMatcherFn,
	SheriffConfig,
	TagConfigValue,
	TagMatcherFn
} from "./config";

const plugin: ConfiguredPlugin = defineConfiguredPlugin("sheriff", [deepImportRule, dependencyRule, encapsulationRule]);

export default plugin;
