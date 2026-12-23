import type { DuplicateRegistration } from "../registration/duplicate-registration";

export interface RegistrationMessage {
	data: Record<string, string>;
	messageId: "ownedElsewhere" | "providedElsewhere";
}

/**
 * The message for the class `name`, provided again by the linted module:
 * it names the owner of the class, the one module that exports it, and
 * advises importing it; without an owner it names every other module that
 * provides the class.
 */
export function registrationMessage(name: string, duplicate: DuplicateRegistration): RegistrationMessage {
	const { others, owner } = duplicate;
	if (owner !== null) {
		return { data: { name, owner }, messageId: "ownedElsewhere" };
	}

	return {
		data: { modules: enumerated(others.map((other) => `\`${other}\``)), name },
		messageId: "providedElsewhere"
	};
}

/** `a`, `a and b`, `a, b and c`. */
function enumerated(items: readonly string[]): string {
	const last = items.at(-1) ?? "";
	if (items.length < 2) {
		return last;
	}

	return `${items.slice(0, -1).join(", ")} and ${last}`;
}
