import { traverse } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { componentMetadata } from "../component/component-metadata";
import { templateFileOf } from "../component/template-file-of";

/** The component classes of `program`, read from `componentFile`, whose `templateUrl` names `templateFile`. */
export function templateOwners(program: ESTree.Program, componentFile: string, templateFile: string): ESTree.Class[] {
	const owners: ESTree.Class[] = [];

	traverse(program, (node) => {
		if (node.type !== "ClassDeclaration" && node.type !== "ClassExpression") {
			return undefined;
		}

		const ownsTemplate = node.decorators.some((decorator) => {
			const metadata = componentMetadata(decorator);

			return metadata !== null && templateFileOf(metadata, componentFile) === templateFile;
		});

		if (ownsTemplate) {
			owners.push(node);
		}

		return undefined;
	});

	return owners;
}
