import type { ESTree, SourceCode } from "@oxlint/plugins";

import { httpRouteFromDecorator } from "../decorator/http-route-from-decorator";
import type { DecoratedRoute } from "./decorated-route";
import { decoratedRoute } from "./decorated-route";

export function httpRoutesOnMethod(node: ESTree.MethodDefinition, sourceCode: SourceCode): DecoratedRoute[] {
	return node.decorators.flatMap((decorator) =>
		decoratedRoute(decorator, httpRouteFromDecorator(decorator, sourceCode))
	);
}
