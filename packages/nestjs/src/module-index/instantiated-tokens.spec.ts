import { describe, expect, it } from "vitest";

import type { MetadataList, ModuleDefinition, SourcedEntry, TokenIdentity } from "../module-metadata";
import { instantiatedTokens } from "./instantiated-tokens";

const EMPTY = { entries: [], resolved: true };
const NOTHING = { controllers: EMPTY, exports: EMPTY, imports: EMPTY, providers: EMPTY };
const PLACE = { file: "/app/users.module.ts", start: 0 };

const USERS_SERVICE: TokenIdentity = {
	file: "/app/users.service.ts",
	kind: "declaration",
	name: "UsersService",
	start: 13
};
const USERS_CONTROLLER: TokenIdentity = {
	file: "/app/users.controller.ts",
	kind: "declaration",
	name: "UsersController",
	start: 13
};
const USERS: TokenIdentity = { kind: "string", value: "users" };

function list(...entries: SourcedEntry[]): MetadataList<SourcedEntry> {
	return { entries, resolved: true };
}

function reference(token: TokenIdentity): SourcedEntry {
	return { ...PLACE, kind: "reference", token };
}

function substitution(
	use: "useClass" | "useExisting" | "useValue",
	implementation: TokenIdentity | null
): SourcedEntry {
	return { ...PLACE, alias: null, implementation, kind: "provider", scope: null, token: USERS, use };
}

describe(instantiatedTokens, () => {
	describe("when the decorator names classes", () => {
		it("gives the controllers, then the providers and the classes of useClass", () => {
			expect.assertions(1);

			const definition: ModuleDefinition<SourcedEntry> = {
				decorator: {
					...NOTHING,
					controllers: list(reference(USERS_CONTROLLER)),
					providers: list(substitution("useClass", USERS_SERVICE), reference(USERS_SERVICE))
				},
				dynamic: [],
				dynamicResolved: true
			};

			expect(instantiatedTokens(definition)).toStrictEqual([
				{ role: "controllers", token: USERS_CONTROLLER },
				{ role: "useClass", token: USERS_SERVICE },
				{ role: "providers", token: USERS_SERVICE }
			]);
		});
	});

	describe("when a static method returns metadata", () => {
		it("gives the classes of the returned object after those of the decorator", () => {
			expect.assertions(1);

			const definition: ModuleDefinition<SourcedEntry> = {
				decorator: { ...NOTHING, controllers: list(reference(USERS_CONTROLLER)) },
				dynamic: [{ ...NOTHING, providers: list(reference(USERS_SERVICE)) }],
				dynamicResolved: false
			};

			expect(instantiatedTokens(definition)).toStrictEqual([
				{ role: "controllers", token: USERS_CONTROLLER },
				{ role: "providers", token: USERS_SERVICE }
			]);
		});
	});

	describe("when an entry instantiates nothing", () => {
		it("leaves out the other provider objects, forward references, calls and unknown entries", () => {
			expect.assertions(1);

			const definition: ModuleDefinition<SourcedEntry> = {
				decorator: {
					...NOTHING,
					providers: list(
						substitution("useExisting", null),
						substitution("useValue", null),
						{
							...PLACE,
							alias: null,
							implementation: null,
							inject: EMPTY,
							kind: "provider",
							scope: null,
							token: USERS,
							use: "useFactory"
						},
						{ ...PLACE, kind: "forward-reference", token: USERS_SERVICE },
						{ ...PLACE, kind: "dynamic-module", method: "forRoot", token: USERS_SERVICE },
						{ ...PLACE, kind: "unknown" }
					)
				},
				dynamic: [],
				dynamicResolved: true
			};

			expect(instantiatedTokens(definition)).toStrictEqual([]);
		});

		it("leaves out the classes that exports and imports name, and a provider object among the controllers", () => {
			expect.assertions(1);

			const definition: ModuleDefinition<SourcedEntry> = {
				decorator: {
					...NOTHING,
					controllers: list(substitution("useClass", USERS_SERVICE)),
					exports: list(reference(USERS_SERVICE)),
					imports: list(reference(USERS_SERVICE))
				},
				dynamic: [],
				dynamicResolved: true
			};

			expect(instantiatedTokens(definition)).toStrictEqual([]);
		});
	});
});
