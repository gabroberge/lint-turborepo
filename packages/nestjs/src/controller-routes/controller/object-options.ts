import { staticProperties } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { routePaths } from "../path/route-paths";
import { routeVersion } from "../version/route-version";
import type { ControllerOptions } from "./controller-options";

/**
 * The `path` and `version` of a `@Controller({ … })` object. A spread or a
 * computed key may set either, so both are then unresolved.
 */
export function objectOptions(sourceCode: SourceCode, object: ESTree.ObjectExpression): ControllerOptions {
	const properties = staticProperties(object);
	if (properties.length !== object.properties.length) {
		return { prefixes: [{ kind: "unresolved", node: object }], version: { kind: "unresolved" } };
	}

	const path = properties.find((property) => property.key === "path");
	const version = properties.find((property) => property.key === "version");
	const prefixes = routePaths(sourceCode, path?.value);
	if (version === undefined) {
		return { prefixes, version: null };
	}

	return { prefixes, version: routeVersion(version.value) };
}
