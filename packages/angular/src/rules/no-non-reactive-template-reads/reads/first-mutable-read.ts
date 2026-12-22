import { isCallable, isMutableProperty, isReadonlyMapped } from "@gabroberge/typescript-ast";

import type { TemplateContext } from "../../../workspace";
import { compilerCli, typescript } from "../../../workspace";
import type { MemberRead } from "../template/member-chain";

/**
 * The first read of a chain of member reads that reads mutable state
 * without a signal, or `null` when none does. Such a read is of a property
 * that can be assigned again and holds plain data:
 *
 * - a `readonly` property, a method or an accessor is not one;
 * - neither is a property that holds a signal, a Signal Forms field or a
 *   function, which is called to be read;
 * - neither is an input of the component, which Angular sets itself.
 *
 * A chain that starts at a name the template declares is not judged: the
 * expression that gives the name its value is.
 */
export function firstMutableRead(context: TemplateContext, chain: readonly MemberRead[]): MemberRead | null {
	const [root] = chain;
	if (root === undefined || context.symbolOf(root)?.kind !== compilerCli().SymbolKind.Expression) {
		return null;
	}

	return chain.find((read, index) => isMutableRead(context, read, chain[index - 1])) ?? null;
}

/** Whether the read of a chain, after the reads before it, reads a mutable property that holds plain data. */
function isMutableRead(context: TemplateContext, read: MemberRead, owner: MemberRead | undefined): boolean {
	const symbol = context.symbolOf(read);
	const type = context.typeOf(read);
	if (symbol === null || type === null) {
		return false;
	}

	const property = context.tsSymbolOf(symbol);
	if (property === null || !isMutableProperty(typescript(), property) || isCallable(context.checker, type)) {
		return false;
	}

	if (owner === undefined) {
		return !context.isInput(read.name);
	}

	const ownerType = context.typeOf(owner);

	return ownerType === null || !isReadonlyMapped(typescript(), context.checker, ownerType);
}
