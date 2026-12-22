import type { ResponseInjection } from "../../../response-injection";

/**
 * The injection that leaves a handler to send its response itself: its first
 * `@Res()` or `@Response()`, otherwise its first `@Next()`. `null` when
 * nothing is injected, and when an injection has `passthrough` on, which
 * holds for the whole handler, or has options that cannot be read.
 */
export function manualInjection(injections: readonly ResponseInjection[]): ResponseInjection | null {
	if (injections.some((injection) => injection.passthrough !== "off")) {
		return null;
	}

	return injections.find((injection) => injection.decorator !== "Next") ?? injections.at(0) ?? null;
}
