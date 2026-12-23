import type { HostKind } from "../host/host-kind";
import type { RequestScopeChain } from "../propagation/request-scope-chain";

export interface PropagationMessage {
	data: Record<string, string>;
	messageId: "scheduleInjectsRequest" | "scheduleInjectsScoped" | "strategyInjectsRequest" | "strategyInjectsScoped";
}

const INJECTS_REQUEST = { schedule: "scheduleInjectsRequest", strategy: "strategyInjectsRequest" } as const;

const INJECTS_SCOPED = { schedule: "scheduleInjectsScoped", strategy: "strategyInjectsScoped" } as const;

/**
 * The message for the host `host` of kind `kind`, which a parameter of its
 * constructor makes request-scoped through `chain`. It names every class of
 * the chain, and advises resolving the first one, the class the host
 * injects, at call time. A host that injects the `REQUEST` token itself has
 * no class to resolve.
 */
export function propagationMessage(kind: HostKind, host: string, chain: RequestScopeChain): PropagationMessage {
	const [dependency] = chain.classes;
	if (dependency === undefined) {
		return { data: { host }, messageId: INJECTS_REQUEST[kind] };
	}

	return { data: { chain: chainText(chain), dependency, host }, messageId: INJECTS_SCOPED[kind] };
}

function chainText(chain: RequestScopeChain): string {
	const links = chain.classes.map((name) => `\`${name}\``);
	if (chain.end === "request-token") {
		links.push("the `REQUEST` object");
	}

	return links.join(", which injects ");
}
