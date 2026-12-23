import { describe, expect, it } from "vitest";

import type { InjectionScope } from "../../../injection-scope";
import type { TokenIdentity } from "../../../module-metadata";
import { tokenKey } from "../../../module-metadata";
import type { Dependencies, RequestScopeChain } from "./request-scope-chain";
import { requestScopeChain } from "./request-scope-chain";

interface DeclaredClass {
	injects: TokenIdentity[];
	name: string;
	scope: InjectionScope | null;
}

const REQUEST: TokenIdentity = { kind: "import", name: "REQUEST", source: "@nestjs/core" };

/** The token of the class `name` of the project. */
function classNamed(name: string): TokenIdentity {
	return { file: "/app/src/providers.ts", kind: "declaration", name, start: 0 };
}

/** A class `name` in `scope` whose constructor injects `injects`, in that order. */
function declared(name: string, scope: InjectionScope | null, ...injects: TokenIdentity[]): DeclaredClass {
	return { injects, name, scope };
}

/** A project that declares `classes`, with a provider object registered under each class of `substituted`. */
function project(classes: readonly DeclaredClass[], substituted: readonly string[] = []): Dependencies {
	const byKey = new Map(classes.map((entry) => [tokenKey(classNamed(entry.name)), entry]));
	const replaced = new Set(substituted.map((name) => tokenKey(classNamed(name))));

	return {
		classOf(token) {
			const found = byKey.get(tokenKey(token));
			if (found === undefined) {
				return null;
			}

			return { parameters: found.injects.map((injected) => ({ token: injected })), scope: found.scope };
		},
		registrations(token) {
			if (replaced.has(tokenKey(token))) {
				return [token];
			}

			return [];
		}
	};
}

const TENANT = declared("TenantContext", "request");
const CLOCK = declared("Clock", "default");
const REPOSITORY = declared("TenantRepository", "default", classNamed("Clock"), classNamed("TenantContext"));
const SERVICE = declared("UsersService", "default", classNamed("TenantRepository"));
const AUDIT = declared("AuditTrail", "default", REQUEST);

const CLASSES = [TENANT, CLOCK, REPOSITORY, SERVICE, AUDIT];

/** The chain of the class `name` in a project that declares `classes`. */
function chainOf(name: string, classes: readonly DeclaredClass[] = CLASSES): RequestScopeChain | null {
	return requestScopeChain(project(classes), classNamed(name));
}

describe(requestScopeChain, () => {
	describe("a class that declares the request scope", () => {
		it("ends the chain at itself", () => {
			expect.assertions(1);

			expect(chainOf("TenantContext")).toStrictEqual({ classes: ["TenantContext"], end: "class" });
		});
	});

	describe("a class in the default scope that injects a request-scoped class", () => {
		it("gives the two classes, at depth one", () => {
			expect.assertions(1);

			expect(chainOf("TenantRepository")).toStrictEqual({
				classes: ["TenantRepository", "TenantContext"],
				end: "class"
			});
		});

		it("gives every class on the way, at depth two", () => {
			expect.assertions(1);

			expect(chainOf("UsersService")).toStrictEqual({
				classes: ["UsersService", "TenantRepository", "TenantContext"],
				end: "class"
			});
		});
	});

	describe("the REQUEST token of @nestjs/core", () => {
		it("ends the chain without a class when it is the dependency", () => {
			expect.assertions(1);

			expect(requestScopeChain(project(CLASSES), REQUEST)).toStrictEqual({ classes: [], end: "request-token" });
		});

		it("ends the chain after the class that injects it", () => {
			expect.assertions(1);

			expect(chainOf("AuditTrail")).toStrictEqual({ classes: ["AuditTrail"], end: "request-token" });
		});
	});

	describe("a class that nothing makes request-scoped", () => {
		it("has no chain when it injects nothing", () => {
			expect.assertions(1);

			expect(chainOf("Clock")).toBeNull();
		});

		it("has no chain when its dependencies inject each other in a circle", () => {
			expect.assertions(1);

			const first = declared("First", "default", classNamed("Second"));
			const second = declared("Second", "default", classNamed("First"), classNamed("Clock"));

			expect(chainOf("First", [first, second, CLOCK])).toBeNull();
		});
	});

	describe("a dependency whose scope is not certain", () => {
		it.each([
			["a string token", { kind: "string", value: "tenant" }],
			["a token that cannot be read", { kind: "unknown" }],
			["a class of a package", { kind: "import", name: "Reflector", source: "@nestjs/core" }],
			["a REQUEST of another package", { kind: "import", name: "REQUEST", source: "./tokens" }],
			["a class the project does not declare", classNamed("Missing")]
		] as const)("has no chain for %s", (_, token) => {
			expect.assertions(1);

			expect(requestScopeChain(project(CLASSES), token)).toBeNull();
		});

		it.each([
			["a transient class", "transient"],
			["a class whose scope cannot be read", "unknown"],
			["a class that declares no scope", null]
		] as const)("is not followed through %s", (_, scope) => {
			expect.assertions(1);

			const holder = declared("Holder", scope, classNamed("TenantContext"));

			expect(chainOf("Holder", [holder, TENANT])).toBeNull();
		});

		it("has no chain for a request-scoped class a provider object is registered under", () => {
			expect.assertions(1);

			const dependencies = project(CLASSES, ["TenantContext"]);

			expect(requestScopeChain(dependencies, classNamed("TenantContext"))).toBeNull();
		});

		it("is not followed through a class a provider object is registered under", () => {
			expect.assertions(1);

			const dependencies = project(CLASSES, ["TenantRepository"]);

			expect(requestScopeChain(dependencies, classNamed("UsersService"))).toBeNull();
		});
	});

	describe("a class with several dependencies", () => {
		it("gives the chain of the first parameter that has one", () => {
			expect.assertions(1);

			const facade = declared(
				"Facade",
				"default",
				classNamed("Clock"),
				classNamed("AuditTrail"),
				classNamed("TenantContext")
			);

			expect(chainOf("Facade", [...CLASSES, facade])).toStrictEqual({
				classes: ["Facade", "AuditTrail"],
				end: "request-token"
			});
		});
	});
});
