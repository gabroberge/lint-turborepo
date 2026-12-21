import type { ESTree } from "@oxlint/plugins";

import type { ParsedComponentFile } from "../template-file/parse-component-file";
import { parseComponentFile } from "../template-file/parse-component-file";
import { templateFileContext } from "./template-file-context";
import { templateFileDir } from "./template-file-dir";

export interface ParsedCard extends ParsedComponentFile {
	/** The exported `Card` component class. */
	card: ESTree.Class;
}

/** The typed fixture component `card.ts` of the template file project. */
export function parsedCard(): ParsedCard {
	const parsed = parseComponentFile(templateFileContext(templateFileDir), `${templateFileDir}/card.ts`);
	const exported = parsed.program.body.find((statement) => statement.type === "ExportNamedDeclaration");

	if (exported?.declaration?.type !== "ClassDeclaration") {
		throw new Error("card.ts does not export a class");
	}

	return { ...parsed, card: exported.declaration };
}
