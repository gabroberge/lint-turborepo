import type { ModuleDefinition, ModuleEntry, TokenIdentity } from "../../../module-metadata";

/** An entry of `providers` that names a class. */
export interface ClassProvider<Entry extends ModuleEntry> {
	entry: Entry;
	token: ClassToken;
}

/** The identity of a class: its declaration in the project, or its import from a package. Its `name` is the one the class is declared or exported under. */
export type ClassToken = Extract<TokenIdentity, { name: string }>;

/**
 * The entries of `providers` that name a class, in `@Module` and in the
 * objects static methods return, in source order. A provider object, a
 * dynamic module call, a forward reference, a string and an entry that
 * cannot be read name none.
 */
export function classProviders<Entry extends ModuleEntry>(definition: ModuleDefinition<Entry>): ClassProvider<Entry>[] {
	return [definition.decorator, ...definition.dynamic].flatMap((metadata) =>
		metadata.providers.entries.flatMap((entry) => {
			const token = classToken(entry);
			if (token === null) {
				return [];
			}

			return [{ entry, token }];
		})
	);
}

function classToken(entry: ModuleEntry): ClassToken | null {
	if (entry.kind !== "reference") {
		return null;
	}

	const { token } = entry;
	if (token.kind !== "declaration" && token.kind !== "import") {
		return null;
	}

	return token;
}
