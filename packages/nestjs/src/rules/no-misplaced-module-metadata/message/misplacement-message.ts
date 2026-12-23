import type { ClassRole } from "../../../managed-class";
import type { ModuleEntry } from "../../../module-metadata";
import type { ModuleArray } from "../entry/class-references";
import type { Misplacement } from "../misplacement/misplacements";

export interface MisplacementMessage {
	data: Record<string, string>;
	messageId: "controllerAsProvider" | "misplaced" | "moduleAsProvider" | "refusedModule" | "severalRoles";
}

const KINDS: Record<ClassRole, string> = { controller: "a controller", module: "a module", provider: "a provider" };

const EXPECTED: Record<ModuleArray, string> = {
	controllers: KINDS.controller,
	imports: KINDS.module,
	providers: KINDS.provider
};

/**
 * The message of a misplacement, for the class written as `name`: one of
 * its own for a module and for a controller in `providers`, which Nest
 * accepts without a word, and one without a destination for a class with
 * several roles. A module in `imports` has another role there: its message
 * names the decorators that give it, as they are to be removed.
 */
export function misplacementMessage(misplacement: Misplacement<ModuleEntry>, name: string): MisplacementMessage {
	const { array, decorators, roles, target } = misplacement;
	const data = {
		array,
		expected: EXPECTED[array],
		kind: roles.map((role) => KINDS[role]).join(" and "),
		name
	};

	if (array === "imports" && roles.includes("module")) {
		const refused = decorators.filter((decorator) => decorator.role !== "module");

		return {
			data: { ...data, decorators: refused.map((decorator) => `\`@${decorator.name}()\``).join(" and ") },
			messageId: "refusedModule"
		};
	}

	if (target === null) {
		return { data, messageId: "severalRoles" };
	}

	return { data: { ...data, target }, messageId: messageId(array, target) };
}

function messageId(array: ModuleArray, target: ModuleArray): MisplacementMessage["messageId"] {
	if (array !== "providers") {
		return "misplaced";
	}

	if (target === "imports") {
		return "moduleAsProvider";
	}

	return "controllerAsProvider";
}
