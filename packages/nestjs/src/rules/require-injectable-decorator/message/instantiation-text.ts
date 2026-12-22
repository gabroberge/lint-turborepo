import type { ClassInstantiation } from "../../../module-index";
import type { TokenIdentity } from "../../../module-metadata";

/** What a message says of the place that has Nest instantiate a class, after the name of the class. */
export function instantiationText(instantiation: ClassInstantiation): string {
	if (instantiation.kind === "enhancer") {
		return `is applied with \`@${instantiation.decorator}()\` on ${label(instantiation.host)}`;
	}

	if (instantiation.role === "controllers") {
		return `is a controller of ${label(instantiation.module)}`;
	}

	return `is provided by ${label(instantiation.module)}`;
}

function label(token: TokenIdentity): string {
	if (token.kind !== "declaration") {
		return "a class";
	}

	return `\`${token.name}\``;
}
