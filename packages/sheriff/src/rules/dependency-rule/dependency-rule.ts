/**
 * Report imports of a module whose tags the importing module's tags may not depend on, according to the `depRules`
 * of `sheriff.config.ts`. Off when the project has no `sheriff.config.ts`.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { sheriffMessages } from "../../rule";
import { lint } from "./lint";

export const dependencyRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description: "Enforce the dependency rules between module tags of `sheriff.config.ts`.",
			recommended: true
		},
		messages: sheriffMessages,
		schema: [],
		type: "problem"
	},
	name: "dependency-rule"
};
