import { decorator, identifier } from "@gabroberge/oxlint-testing";

import type { SingleValueDecorator } from "../decorator/single-value-decorators";

/** A single-value decorator written `@text`, of the group `group`. */
export function singleValue(
	text: string,
	group: string = text,
	origin: SingleValueDecorator["origin"] = "default"
): SingleValueDecorator {
	return { group, node: decorator(identifier(text)), origin, text };
}
