import type { DynamicModule, Provider } from "@nestjs/common";
import { describe, expect, it } from "vitest";

import { moduleClass } from "../testing/module-class";
import { providerClass } from "../testing/provider-class";
import { start } from "../testing/start";

const REGISTRY = "registry";

const registryProvider: Provider = { provide: REGISTRY, useValue: "the registry" };

const usersProvider: Provider = { provide: "users", useValue: "the users" };

/** The first sentence of the error Nest throws for `token` exported by the module class `module`. */
function unknownExport(token: string, module: string): string {
	return `Nest cannot export a provider/module that is not a part of the currently processed module (${module}). Please verify whether the exported ${token} is available in this particular context.`;
}

describe("startup of Nest with module exports", () => {
	describe("when a module exports what it neither provides nor imports", () => {
		it("fails for a class, naming the export and the module", async () => {
			expect.assertions(1);

			const usersService = providerClass("UsersService");
			const root = moduleClass("UsersModule", {
				exports: [usersService, providerClass("UsersRepository")],
				providers: [usersService]
			});

			await expect(start(root)).rejects.toThrow(unknownExport("UsersRepository", "UsersModule"));
		});

		it("fails for a string token", async () => {
			expect.assertions(1);

			const root = moduleClass("UsersModule", { exports: [REGISTRY], providers: [usersProvider] });

			await expect(start(root)).rejects.toThrow(unknownExport(REGISTRY, "UsersModule"));
		});

		it("fails for a provider object whose token is not provided", async () => {
			expect.assertions(1);

			const root = moduleClass("UsersModule", { exports: [registryProvider], providers: [usersProvider] });

			await expect(start(root)).rejects.toThrow(unknownExport(REGISTRY, "UsersModule"));
		});

		it("fails for a module that is not imported", async () => {
			expect.assertions(1);

			const database = moduleClass("DatabaseModule", {});
			const root = moduleClass("UsersModule", { exports: [database], providers: [usersProvider] });

			await expect(start(root)).rejects.toThrow(unknownExport("DatabaseModule", "UsersModule"));
		});
	});

	describe("when a module exports what it provides or imports", () => {
		it("starts with a provided class", async () => {
			expect.assertions(1);

			const usersService = providerClass("UsersService");
			const root = moduleClass("UsersModule", { exports: [usersService], providers: [usersService] });
			const application = await start(root);

			expect(application.get(usersService)).toBeInstanceOf(usersService);
		});

		it("starts with the token of a provider object, and with a provider object for that token", async () => {
			expect.assertions(1);

			const root = moduleClass("UsersModule", {
				exports: [REGISTRY, registryProvider],
				providers: [registryProvider]
			});
			const application = await start(root);

			expect(application.get<string>(REGISTRY)).toBe("the registry");
		});

		it("starts with an imported module", async () => {
			expect.assertions(1);

			const database = moduleClass("DatabaseModule", { exports: [REGISTRY], providers: [registryProvider] });
			const root = moduleClass("UsersModule", { exports: [database], imports: [database] });
			const application = await start(root);

			expect(application.get<string>(REGISTRY)).toBe("the registry");
		});
	});

	describe("when a dynamic module is returned for its own class", () => {
		it("starts with an export of the returned object that `@Module` provides", async () => {
			expect.assertions(1);

			const database = moduleClass("DatabaseModule", { providers: [registryProvider] });
			const application = await start({ exports: [REGISTRY], module: database });

			expect(application.get<string>(REGISTRY)).toBe("the registry");
		});

		it("starts with an export of `@Module` that the returned object provides", async () => {
			expect.assertions(1);

			const database = moduleClass("DatabaseModule", { exports: [REGISTRY] });
			const application = await start({ module: database, providers: [registryProvider] });

			expect(application.get<string>(REGISTRY)).toBe("the registry");
		});

		it("fails with that export of `@Module` for the class used without the returned object", async () => {
			expect.assertions(1);

			const database = moduleClass("DatabaseModule", { exports: [REGISTRY] });

			await expect(start(database)).rejects.toThrow(unknownExport(REGISTRY, "DatabaseModule"));
		});
	});

	describe("when a dynamic module is returned for another class", () => {
		it("starts with an export that only the `@Module` of that class provides", async () => {
			expect.assertions(1);

			const database = moduleClass("DatabaseModule", { providers: [registryProvider] });
			const returned: DynamicModule = { exports: [REGISTRY], module: database };
			const root = moduleClass("UsersModule", { imports: [returned] });
			const application = await start(root);

			expect(application.get<string>(REGISTRY)).toBe("the registry");
		});

		it("fails with an export that neither the object nor that class provides", async () => {
			expect.assertions(1);

			const database = moduleClass("DatabaseModule", { providers: [usersProvider] });
			const returned: DynamicModule = { exports: [REGISTRY], module: database };
			const root = moduleClass("UsersModule", { imports: [returned] });

			await expect(start(root)).rejects.toThrow(unknownExport(REGISTRY, "DatabaseModule"));
		});
	});

	describe("when a module class extends another module class", () => {
		it("starts with an export that only the `@Module` of the base class provides", async () => {
			expect.assertions(1);

			const base = moduleClass("BaseModule", { providers: [registryProvider] });
			const root = moduleClass("UsersModule", { exports: [REGISTRY] }, base);
			const application = await start(root);

			expect(application.get<string>(REGISTRY)).toBe("the registry");
		});

		it("fails with that export once its own `@Module` sets `providers`", async () => {
			expect.assertions(1);

			const base = moduleClass("BaseModule", { providers: [registryProvider] });
			const root = moduleClass("UsersModule", { exports: [REGISTRY], providers: [usersProvider] }, base);

			await expect(start(root)).rejects.toThrow(unknownExport(REGISTRY, "UsersModule"));
		});

		it("starts with an export of a module that only the `@Module` of the base class imports", async () => {
			expect.assertions(1);

			const database = moduleClass("DatabaseModule", { exports: [REGISTRY], providers: [registryProvider] });
			const base = moduleClass("BaseModule", { imports: [database] });
			const root = moduleClass("UsersModule", { exports: [database] }, base);
			const application = await start(root);

			expect(application.get<string>(REGISTRY)).toBe("the registry");
		});
	});

	describe("when an entry is an object held by a name", () => {
		it("starts with a provider object listed by name in `providers`, its token exported", async () => {
			expect.assertions(1);

			const root = moduleClass("UsersModule", { exports: [REGISTRY], providers: [registryProvider] });
			const application = await start(root);

			expect(application.get<string>(REGISTRY)).toBe("the registry");
		});

		it("starts with a provider object listed by name in `exports`, its token provided in place", async () => {
			expect.assertions(1);

			const root = moduleClass("UsersModule", {
				exports: [registryProvider],
				providers: [{ provide: REGISTRY, useValue: "the registry" }]
			});
			const application = await start(root);

			expect(application.get<string>(REGISTRY)).toBe("the registry");
		});

		it("starts with a dynamic module listed by name in `imports`, its class exported", async () => {
			expect.assertions(1);

			const database = moduleClass("DatabaseModule", {});
			const databaseModule: DynamicModule = {
				exports: [REGISTRY],
				module: database,
				providers: [registryProvider]
			};
			const root = moduleClass("UsersModule", { exports: [database], imports: [databaseModule] });
			const application = await start(root);

			expect(application.get<string>(REGISTRY)).toBe("the registry");
		});

		it("starts with a dynamic module listed by name in `exports`, its class imported", async () => {
			expect.assertions(1);

			const database = moduleClass("DatabaseModule", { exports: [REGISTRY], providers: [registryProvider] });
			const databaseModule: DynamicModule = { module: database };
			const root = moduleClass("UsersModule", { exports: [databaseModule], imports: [database] });
			const application = await start(root);

			expect(application.get<string>(REGISTRY)).toBe("the registry");
		});
	});
});
