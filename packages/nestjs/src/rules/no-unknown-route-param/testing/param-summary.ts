import type { SourceCode } from "@oxlint/plugins";

import type { NamedParam } from "../param/named-params";

export interface ParamSummary {
	name: string;
	node: string;
}

/** A plain-data view of a named param, with the source text of its argument. */
export function paramSummary(sourceCode: SourceCode, param: NamedParam): ParamSummary {
	return { name: param.name, node: sourceCode.getText(param.node) };
}
