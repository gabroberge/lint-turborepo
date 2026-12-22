import type { AppliedDirective } from "../../../workspace";
import { selectorAttributes } from "../../../workspace";

/**
 * The attribute names that the directives applied to an element already
 * read: those their selector requires, and their inputs, which a static
 * attribute sets.
 */
export function claimedAttributes(applied: readonly AppliedDirective[]): Set<string> {
	return new Set(
		applied.flatMap((directive) => [...directive.inputs, ...selectorAttributes(directive.selector ?? "")])
	);
}
