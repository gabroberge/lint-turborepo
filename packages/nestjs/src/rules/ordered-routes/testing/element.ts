import type { StaticStringElement } from "@gabroberge/oxlint-estree";

export function element(path: string): StaticStringElement {
	return {
		element: { name: path, type: "Identifier" } as StaticStringElement["element"],
		value: path
	};
}
