import { classMemberName } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

export interface LifecycleHook {
	name: string;
	node: ESTree.MethodDefinition;
}

const LIFECYCLE_HOOKS: ReadonlySet<string> = new Set([
	"beforeApplicationShutdown",
	"onApplicationBootstrap",
	"onApplicationShutdown",
	"onModuleDestroy",
	"onModuleInit"
]);

/**
 * The instance methods of a class that are named like a lifecycle hook, in
 * source order, whatever the class implements. Static and abstract methods,
 * accessors, and computed or quoted names are left out.
 */
export function lifecycleHooks(node: ESTree.Class): LifecycleHook[] {
	return node.body.body.flatMap((member) => {
		if (member.type !== "MethodDefinition" || member.kind !== "method" || member.static) {
			return [];
		}

		const name = classMemberName(member);
		if (name === null || !LIFECYCLE_HOOKS.has(name)) {
			return [];
		}

		return [{ name, node: member }];
	});
}
