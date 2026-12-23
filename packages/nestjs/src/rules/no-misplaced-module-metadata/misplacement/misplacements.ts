import type { ClassRole, DecoratorName } from "../../../managed-class";
import { classRoles } from "../../../managed-class";
import type { ModuleEntry } from "../../../module-metadata";
import type { ClassReference, ModuleArray } from "../entry/class-references";

/** A class written in an array of a module that does not take it. */
export interface Misplacement<Entry extends ModuleEntry> extends ClassReference<Entry> {
	/** The decorators that give the class a role, in source order. */
	decorators: RoleDecorator[];
	/** The roles of the class. Only in `imports` may the one its array takes be among them. */
	roles: ClassRole[];
	/** The array that takes the class, `null` for a class with several roles. */
	target: ModuleArray | null;
}

export interface RoleDecorator {
	/** The name its NestJS package exports the decorator under. */
	name: string;
	role: ClassRole;
}

const ARRAY_OF_ROLE: Record<ClassRole, ModuleArray> = {
	controller: "controllers",
	module: "imports",
	provider: "providers"
};

/**
 * The references whose class has roles that its array does not take:
 * - none of them is the one of the array: a module outside `imports`, a
 *   controller outside `controllers`, a provider outside `providers`;
 * - in `imports`, a module that is a provider or a controller too, which
 *   Nest refuses there as it does any provider or controller.
 *
 * `decoratorsOf` gives the NestJS decorators of the class an entry names,
 * none when the class cannot be read. A class none of whose decorators
 * gives a role is left alone, and so is, in `controllers` and in
 * `providers`, a class with the role of its array among others.
 */
export function misplacements<Entry extends ModuleEntry>(
	references: readonly ClassReference<Entry>[],
	decoratorsOf: (entry: Entry) => readonly DecoratorName[]
): Misplacement<Entry>[] {
	return references.flatMap((reference) => {
		const written = decoratorsOf(reference.entry);
		const roles = classRoles(written);
		const arrays = roles.map((role) => ARRAY_OF_ROLE[role]);
		if (arrays.length === 0 || isTaken(reference.array, arrays)) {
			return [];
		}

		const decorators = written.flatMap((decorator) =>
			classRoles([decorator]).map((role) => ({ name: decorator.name, role }))
		);

		return [{ ...reference, decorators, roles, target: soleArray(arrays) }];
	});
}

/** Whether `array` takes a class whose roles go to `arrays`. */
function isTaken(array: ModuleArray, arrays: readonly ModuleArray[]): boolean {
	if (array === "imports") {
		return arrays.every((other) => other === "imports");
	}

	return arrays.includes(array);
}

function soleArray(arrays: readonly ModuleArray[]): ModuleArray | null {
	const [array] = arrays;
	if (array === undefined || arrays.length > 1) {
		return null;
	}

	return array;
}
