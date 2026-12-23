import type { TokenIdentity } from "../../../module-metadata";
import { sameToken } from "../../../module-metadata";
import type { ClassExport } from "../export/class-export";

/** What a module that provides a class also provided elsewhere is told. */
export interface DuplicateRegistration {
	/** The names of the other modules that provide the class, in alphabetical order, then by file. */
	others: string[];
	/** The name of the one module that exports the class, `null` when the class has no such owner. */
	owner: string | null;
}

/** A module that provides a class by naming it in its `providers`. */
export interface ModuleRegistration {
	/** Whether the module exports the class. */
	exports: ClassExport;
	module: TokenIdentity;
}

/**
 * What the registration of a class by `module` duplicates, given every
 * module that provides the class, each once. `null` when no other module
 * does, and for the owner of the class.
 *
 * The owner is the module that exports the class when exactly one does.
 * When none or several do, or when the `exports` of one of them cannot be
 * read in full, the class has no owner and every module that provides it
 * duplicates the others.
 */
export function duplicateRegistration(
	module: TokenIdentity,
	registrations: readonly ModuleRegistration[]
): DuplicateRegistration | null {
	const others = registrations
		.map((registration) => registration.module)
		.filter((other) => !sameToken(other, module));
	if (others.length === 0) {
		return null;
	}

	const owner = soleExporter(registrations);
	if (owner !== null && sameToken(owner, module)) {
		return null;
	}

	return {
		others: others
			.map((other) => declared(other))
			.toSorted((left, right) => compare(left.rank, right.rank))
			.map((other) => other.name),
		owner: ownerName(owner)
	};
}

function compare(left: string, right: string): number {
	if (left < right) {
		return -1;
	}

	if (left > right) {
		return 1;
	}

	return 0;
}

/** The name of a module class, and what orders it among the others: its name, then its file. */
function declared(module: TokenIdentity): { name: string; rank: string } {
	if (module.kind !== "declaration") {
		return { name: "", rank: "" };
	}

	return { name: module.name, rank: `${module.name}\u0000${module.file ?? ""}` };
}

function ownerName(owner: TokenIdentity | null): string | null {
	if (owner === null) {
		return null;
	}

	return declared(owner).name;
}

function soleExporter(registrations: readonly ModuleRegistration[]): TokenIdentity | null {
	const exporters = registrations.filter((registration) => registration.exports === "present");
	const [exporter] = exporters;
	if (
		exporter === undefined ||
		exporters.length > 1 ||
		registrations.some((registration) => registration.exports === "unknown")
	) {
		return null;
	}

	return exporter.module;
}
