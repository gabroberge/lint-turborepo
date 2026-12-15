import type { ModuleConfig } from "../../config";
import { isTagValue, placeholderPattern } from "../../tag";
import { joinPattern } from "./join-pattern";

/** The full path pattern of every tagged entry of `modules`, nesting flattened and placeholders turned into `*`. */
export function modulePatterns(modules: ModuleConfig, prefix = ""): string[] {
	return Object.entries(modules).flatMap(([rawPath, value]) => {
		const path = joinPattern(prefix, rawPath.replace(placeholderPattern(), "*"));

		if (isTagValue(value)) {
			return [path];
		}

		return modulePatterns(value, path);
	});
}
