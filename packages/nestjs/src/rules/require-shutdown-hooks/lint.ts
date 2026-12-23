import type { Context, ESTree, VisitorWithHooks } from "@oxlint/plugins";

import { factoryMethod } from "../../application-bootstrap";
import { checkApplication } from "./check-application";

const LISTENING_FACTORIES = new Set(["create", "createMicroservice"]);

export function lint(context: Context): VisitorWithHooks {
	const creations: ESTree.CallExpression[] = [];

	return {
		CallExpression(node) {
			const method = factoryMethod(context.sourceCode, node);
			if (method !== null && LISTENING_FACTORIES.has(method)) {
				creations.push(node);
			}
		},
		// What covers an application can be written anywhere in the file, so it is judged once the whole file is read.
		"Program:exit"() {
			for (const creation of creations) {
				checkApplication(context, creation);
			}
		}
	};
}
