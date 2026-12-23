import type { Cause } from "./cause";

/** The clause a message opens with: what the annotation is, in place of a class. */
export function causeText(cause: Cause): string {
	switch (cause.kind) {
		case "alias": {
			return `\`${cause.name}\` is a type alias, and TypeScript does not emit the class behind an alias`;
		}

		case "interface": {
			return `\`${cause.name}\` is an interface and does not exist at runtime`;
		}

		case "missing": {
			return "The type is missing";
		}

		case "not-class": {
			return `\`${cause.type}\` is not a class`;
		}
	}
}
