import type { Context } from "@oxlint/plugins";

import type { NamedParam } from "./param/named-params";
import type { RouteParameters } from "./route/route-parameters";

const COLON = ":";

export function checkParam(
	context: Context,
	param: NamedParam,
	declared: RouteParameters | null,
	ignored: readonly string[]
): void {
	if (param.name.startsWith(COLON)) {
		context.report({
			data: { name: param.name.slice(COLON.length) },
			messageId: "colonInName",
			node: param.node
		});

		return;
	}

	if (declared === null || ignored.includes(param.name) || declared.names.includes(param.name)) {
		return;
	}

	context.report({
		data: { name: param.name, parameters: quoted(declared.names), routes: quoted(declared.routes) },
		messageId: messageId(declared),
		node: param.node
	});
}

function messageId(declared: RouteParameters): string {
	if (declared.names.length === 0) {
		return "noRouteParam";
	}

	return "unknownParam";
}

function quoted(values: readonly string[]): string {
	return values.map((value) => `\`${value}\``).join(", ");
}
