import type { Context, ESTree } from "@oxlint/plugins";

import { injectionSites } from "../../injection-site";
import { lintedDeclaration } from "../../module-index";
import type { HostKind } from "./host/host-kind";
import { propagationMessage } from "./message/propagation-message";
import { requestScopeChain } from "./propagation/request-scope-chain";

export function checkPropagation(context: Context, node: ESTree.Class, kind: HostKind): void {
	// The program of the project is asked for only once the file shows a host with constructor parameters.
	const parameters = injectionSites(node).filter((site) => site.target === "parameter");
	if (node.id === null || parameters.length === 0) {
		return;
	}

	const declared = lintedDeclaration(context, node);
	const host = declared?.index.classOf(declared.token) ?? null;
	if (declared === null || host === null) {
		return;
	}

	// A provider object anywhere may replace a class, and an unreadable module may hold one.
	const { index } = declared;
	if (index.registrations(host.token).length > 0 || index.modules.some((module) => !module.complete)) {
		return;
	}

	for (const [position, injected] of host.parameters.entries()) {
		const chain = requestScopeChain(index, injected.token);
		const site = parameters[position];
		if (chain !== null && site !== undefined) {
			context.report({ ...propagationMessage(kind, node.id.name, chain), node: site.node });
		}
	}
}
