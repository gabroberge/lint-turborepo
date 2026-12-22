import { describe, expect, it } from "vitest";

import type { ModuleDefinition, TokenIdentity } from "../module-metadata";
import { listedTokens } from "./listed-tokens";

const EMPTY = { entries: [], resolved: true };
const NOTHING = { controllers: EMPTY, exports: EMPTY, imports: EMPTY, providers: EMPTY };

const USERS_SERVICE: TokenIdentity = {
	file: "/app/users.service.ts",
	kind: "declaration",
	name: "UsersService",
	start: 13
};
const CONFIG_MODULE: TokenIdentity = { kind: "import", name: "ConfigModule", source: "@nestjs/config" };
const ORDERS_MODULE: TokenIdentity = {
	file: "/app/orders.module.ts",
	kind: "declaration",
	name: "OrdersModule",
	start: 13
};

describe(listedTokens, () => {
	describe("when the arrays of the decorator name tokens", () => {
		it("gives each token with the array that lists it", () => {
			expect.assertions(1);

			const definition: ModuleDefinition = {
				decorator: {
					...NOTHING,
					exports: { entries: [{ kind: "reference", token: USERS_SERVICE }], resolved: true },
					imports: {
						entries: [
							{ kind: "dynamic-module", method: "forRoot", token: CONFIG_MODULE },
							{ kind: "forward-reference", token: ORDERS_MODULE }
						],
						resolved: true
					},
					providers: { entries: [{ kind: "reference", token: USERS_SERVICE }], resolved: false }
				},
				dynamic: [],
				dynamicResolved: true
			};

			expect(listedTokens(definition)).toStrictEqual([
				{ role: "exports", token: USERS_SERVICE },
				{ role: "imports", token: CONFIG_MODULE },
				{ role: "imports", token: ORDERS_MODULE },
				{ role: "providers", token: USERS_SERVICE }
			]);
		});
	});

	describe("when a static method returns metadata", () => {
		it("gives the tokens of the returned object after those of the decorator", () => {
			expect.assertions(1);

			const listing = { entries: [{ kind: "reference" as const, token: USERS_SERVICE }], resolved: true };
			const definition: ModuleDefinition = {
				decorator: { ...NOTHING, providers: listing },
				dynamic: [{ ...NOTHING, exports: listing }],
				dynamicResolved: true
			};

			expect(listedTokens(definition)).toStrictEqual([
				{ role: "providers", token: USERS_SERVICE },
				{ role: "exports", token: USERS_SERVICE }
			]);
		});
	});

	describe("when an entry names nothing", () => {
		it("leaves out provider objects and unknown entries", () => {
			expect.assertions(1);

			const definition: ModuleDefinition = {
				decorator: {
					...NOTHING,
					providers: {
						entries: [{ kind: "provider", token: USERS_SERVICE, use: "useValue" }, { kind: "unknown" }],
						resolved: true
					}
				},
				dynamic: [],
				dynamicResolved: true
			};

			expect(listedTokens(definition)).toStrictEqual([]);
		});
	});
});
