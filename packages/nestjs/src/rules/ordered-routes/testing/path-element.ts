import type { StaticStringElement } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

export function pathElement(path: string, start: number, end: number): StaticStringElement {
	return {
		element: { range: [start, end], type: "Literal", value: path } as ESTree.StringLiteral,
		value: path
	};
}
