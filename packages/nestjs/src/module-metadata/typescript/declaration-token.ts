import type { Identifier } from "typescript";

import type { TokenIdentity } from "../model/token-identity";

/** The identity of the class or constant that `name` declares, with the file that declares it. */
export function declarationToken(name: Identifier): TokenIdentity {
	const sourceFile = name.getSourceFile();

	return { file: sourceFile.fileName, kind: "declaration", name: name.text, start: name.getStart(sourceFile) };
}
