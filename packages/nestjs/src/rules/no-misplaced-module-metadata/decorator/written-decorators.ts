import { declaredClass } from "@gabroberge/oxlint-estree";
import type { SourceCode } from "@oxlint/plugins";

import type { DecoratorName } from "../../../managed-class";
import type { LocatedEntry } from "../../../module-metadata";
import { nestDecorator } from "../../../nest-decorator";
import { classNameNode } from "../entry/class-name-node";

/**
 * The NestJS decorators of the class an entry names, as far as the file
 * alone shows them, in source order: those of a class the file declares,
 * named as it is or behind `forwardRef`. None for any other entry, an
 * imported name included: its decorators are in another file.
 *
 * Resolves names in scope: call it while visiting.
 */
export function writtenDecorators(sourceCode: SourceCode, entry: LocatedEntry): DecoratorName[] {
	const name = classNameNode(entry);
	if (name.type !== "Identifier") {
		return [];
	}

	const declaration = declaredClass(sourceCode, name);
	if (declaration === null) {
		return [];
	}

	return declaration.decorators.flatMap((decorator) => {
		const resolved = nestDecorator(sourceCode, decorator);
		if (resolved === null) {
			return [];
		}

		return [{ name: resolved.name, package: resolved.package }];
	});
}
