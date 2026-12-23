import type { InjectionScope } from "../../../injection-scope";
import type { InjectedToken, TokenIdentity } from "../../../module-metadata";
import { tokenKey } from "../../../module-metadata";

/** What the modules of a project say of the classes it injects. The module index is one. */
export interface Dependencies {
	/** The class a token is, `null` when the token is not a class of the project. */
	classOf: (token: TokenIdentity) => DependencyClass | null;
	/** The provider objects registered under a token, in any module. */
	registrations: (token: TokenIdentity) => readonly unknown[];
}

export interface DependencyClass {
	/** The token of each parameter of the constructor the class declares itself. */
	parameters: readonly InjectedToken[];
	/** The scope the class declares on itself, `null` when it declares none. */
	scope: InjectionScope | null;
}

/** Why a dependency is request-scoped. */
export interface RequestScopeChain {
	/** The names of the classes injected one into the next, from the dependency itself. */
	classes: string[];
	/**
	 * What ends the chain: `class` when the last of `classes` declares the
	 * request scope, `request-token` when it injects the `REQUEST` token of
	 * `@nestjs/core`, which is then not one of `classes`.
	 */
	end: "class" | "request-token";
}

/**
 * The chain that makes what Nest injects under `token` request-scoped for
 * certain, `null` when there is none or when it is not certain.
 *
 * The token is followed when it is a class of the project that no provider
 * object replaces: a class that declares the request scope ends the chain,
 * and a class in the default scope is followed through the parameters of
 * its own constructor, at any depth. The `REQUEST` token ends it too.
 *
 * Nothing is followed through a custom token, a class of a package, a class
 * a provider object is registered under, nor a transient class or one whose
 * scope cannot be read.
 */
export function requestScopeChain(dependencies: Dependencies, token: TokenIdentity): RequestScopeChain | null {
	return chainFrom(dependencies, token, new Set());
}

function chainFrom(dependencies: Dependencies, token: TokenIdentity, followed: Set<string>): RequestScopeChain | null {
	if (isRequestToken(token)) {
		return { classes: [], end: "request-token" };
	}

	const key = tokenKey(token);
	if (token.kind !== "declaration" || key === null || followed.has(key)) {
		return null;
	}

	followed.add(key);

	const injected = dependencies.classOf(token);
	if (injected === null || dependencies.registrations(token).length > 0) {
		return null;
	}

	if (injected.scope === "request") {
		return { classes: [token.name], end: "class" };
	}

	if (injected.scope !== "default") {
		return null;
	}

	for (const parameter of injected.parameters) {
		const chain = chainFrom(dependencies, parameter.token, followed);
		if (chain !== null) {
			return { classes: [token.name, ...chain.classes], end: chain.end };
		}
	}

	return null;
}

function isRequestToken(token: TokenIdentity): boolean {
	return token.kind === "import" && token.name === "REQUEST" && token.source === "@nestjs/core";
}
