import type { ModuleConfig, TagConfigValue } from "../config";

/** Whether a `modules` entry gives tags, rather than nesting more path matchers. */
export function isTagValue(value: ModuleConfig | TagConfigValue): value is TagConfigValue {
	return typeof value !== "object" || Array.isArray(value);
}
