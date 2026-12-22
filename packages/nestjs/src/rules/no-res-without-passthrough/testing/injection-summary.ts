import type { SourceCode } from "@oxlint/plugins";

import type { ResponseInjection } from "../injection/response-injection";

export interface InjectionSummary {
	call: string;
	decorator: string;
	parameter: string | null;
	passthrough: string;
}

/** A plain-data view of a response injection, with the source text of its decorator call. */
export function injectionSummary(sourceCode: SourceCode, injection: ResponseInjection): InjectionSummary {
	return {
		call: sourceCode.getText(injection.call),
		decorator: injection.decorator,
		parameter: injection.parameter,
		passthrough: injection.passthrough
	};
}
