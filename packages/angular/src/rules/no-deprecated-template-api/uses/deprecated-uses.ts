import type { TemplateContext } from "../../../workspace";
import { templateApiUses } from "../template/template-api-uses";
import { deprecatedBindings } from "./deprecated-bindings";
import { deprecatedDirectives } from "./deprecated-directives";
import { deprecatedPipes } from "./deprecated-pipes";
import { deprecatedReads } from "./deprecated-reads";
import type { DeprecatedUse } from "./deprecated-use";

/**
 * The uses of deprecated APIs in the nodes of a template context: the
 * components and directives, then their inputs and outputs, the pipes and
 * the members.
 */
export function deprecatedUses(context: TemplateContext): DeprecatedUse[] {
	const uses = templateApiUses(context.nodes);

	return [
		...uses.hosts.flatMap((host) => deprecatedDirectives(context, host)),
		...uses.bindings.flatMap((binding) => deprecatedBindings(context, binding)),
		...uses.pipes.flatMap((pipe) => deprecatedPipes(context, pipe)),
		...uses.reads.flatMap((read) => deprecatedReads(context, read))
	];
}
