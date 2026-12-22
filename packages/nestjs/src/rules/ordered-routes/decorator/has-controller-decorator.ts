import type { ESTree, SourceCode } from "@oxlint/plugins";

import { nestDecorator } from "../../../nest-decorator";
import { NEST_COMMON } from "./nest-common";

export function hasControllerDecorator(node: ESTree.Class, sourceCode: SourceCode): boolean {
	return node.decorators.some((decorator) => {
		const resolved = nestDecorator(sourceCode, decorator);

		return resolved?.package === NEST_COMMON && resolved.name === "Controller";
	});
}
