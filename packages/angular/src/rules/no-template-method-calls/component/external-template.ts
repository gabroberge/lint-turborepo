import type { ESTree } from "@oxlint/plugins";
import { existsSync, readFileSync } from "node:fs";

/** A template read from the file `templateUrl` names. */
export interface ExternalTemplate {
	file: string;
	kind: "external";
	/** The `templateUrl` value, where problems in the file are reported. */
	node: ESTree.Expression;
	text: string;
}

/** The template in `file`, reported on `node`, or `null` when the file does not exist. */
export function externalTemplate(node: ESTree.Expression, file: string): ExternalTemplate | null {
	if (!existsSync(file)) {
		return null;
	}

	return { file, kind: "external", node, text: readFileSync(file, "utf8") };
}
