/**
 * The legacy form of `encapsulation`: the same imports, with Sheriff's former message.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { sheriffMessages } from "../../rule";
import { lint } from "./lint";

export const deepImportRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		deprecated: true,
		docs: {
			description: "Enforce that modules are only imported through their public surface. Use `encapsulation`.",
			recommended: false
		},
		messages: sheriffMessages,
		schema: [],
		type: "problem"
	},
	name: "deep-import"
};
