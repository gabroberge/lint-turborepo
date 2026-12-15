/**
 * Report imports that reach into another module instead of going through its public surface: the barrel file of a
 * barrel module, or any file outside the encapsulated part of a barrel-less module.
 */

import type { PluginRule } from "@gabroberge/oxlint-plugin";

import { sheriffMessages } from "../../rule";
import { lint } from "./lint";

export const encapsulationRule: PluginRule = {
	create(context) {
		return lint(context);
	},
	defaultSeverity: "error",
	meta: {
		docs: {
			description: "Enforce that modules are only imported through their public surface.",
			recommended: true
		},
		messages: sheriffMessages,
		schema: [],
		type: "problem"
	},
	name: "encapsulation"
};
