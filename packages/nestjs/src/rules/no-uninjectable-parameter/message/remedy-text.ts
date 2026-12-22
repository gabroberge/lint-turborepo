import type { TokenSource } from "../../../injection-site";
import type { Cause } from "./cause";

type TypeSource = Exclude<TokenSource, "decorator">;

const NAME_TOKEN: Record<TypeSource, string> = {
	"inject-type": "Pass the token to `@Inject()`.",
	type: "Name the token with `@Inject()`."
};

const OR_NAME_TOKEN: Record<TypeSource, string> = {
	"inject-type": "or pass the token to `@Inject()`.",
	type: "or name the token with `@Inject()`."
};

/**
 * The sentence a message ends with: how to give Nest a token, for a site
 * that reads it from the type alone or through a bare `@Inject()`. The class
 * behind an alias and a missing type are each offered first.
 */
export function remedyText(cause: Cause, source: TypeSource): string {
	if (cause.kind === "alias" && cause.aliased !== null) {
		return `Use \`${cause.aliased}\` as the type, ${OR_NAME_TOKEN[source]}`;
	}

	if (cause.kind === "missing") {
		return `Type it with a class, ${OR_NAME_TOKEN[source]}`;
	}

	return NAME_TOKEN[source];
}
