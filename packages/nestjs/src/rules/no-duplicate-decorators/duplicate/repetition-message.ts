import { HTTP_METHOD_GROUP } from "../decorator/http-method-group";
import type { RepeatedDecorator } from "./repeated-decorators";

export type RepetitionMessage = "conflictingHttpMethods" | "repeated" | "repeatedConfigured" | "repeatedRoute";

/**
 * The message of a repeated decorator. A configured name gets a message that
 * does not say which application wins, since that depends on how the
 * decorator is written.
 */
export function repetitionMessage({ first, repeated }: RepeatedDecorator): RepetitionMessage {
	if (repeated.origin === "configured") {
		return "repeatedConfigured";
	}

	if (repeated.group !== HTTP_METHOD_GROUP) {
		return "repeated";
	}

	if (first.text === repeated.text) {
		return "repeatedRoute";
	}

	return "conflictingHttpMethods";
}
