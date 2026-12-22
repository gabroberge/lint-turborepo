import type { ClassInstantiation } from "../../../module-index";
import type { TokenIdentity } from "../../../module-metadata";

/**
 * The one instantiation a report names, whatever the order the index holds
 * them in: a module before an enhancer decorator, then the first by the name
 * of the module or of the decorated class, by its file, and by the array or
 * the decorator. `null` when nothing instantiates the class.
 */
export function namedInstantiation(instantiations: readonly ClassInstantiation[]): ClassInstantiation | null {
	const [first] = instantiations.toSorted((left, right) => compareRanks(rank(left), rank(right)));

	return first ?? null;
}

function compareRanks(left: readonly string[], right: readonly string[]): number {
	const differing = left.findIndex((part, index) => part !== right[index]);
	const leftPart = left[differing];
	const rightPart = right[differing];
	if (leftPart === undefined || rightPart === undefined) {
		return 0;
	}

	if (leftPart < rightPart) {
		return -1;
	}

	return 1;
}

function declarationRank(token: TokenIdentity): string[] {
	if (token.kind !== "declaration") {
		return ["", ""];
	}

	return [token.name, token.file ?? ""];
}

function rank(instantiation: ClassInstantiation): string[] {
	if (instantiation.kind === "module") {
		return ["0 module", ...declarationRank(instantiation.module), instantiation.role];
	}

	return ["1 enhancer", ...declarationRank(instantiation.host), instantiation.decorator];
}
