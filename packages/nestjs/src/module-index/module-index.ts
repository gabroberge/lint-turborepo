import type { ClassDeclaration } from "typescript";

import type { InjectionScope } from "../injection-scope";
import type {
	InjectedToken,
	ModuleDefinition,
	SourcedEntry,
	SourcedProviderEntry,
	TokenIdentity
} from "../module-metadata";

/** What the index knows of a class declared in a file of the project. */
export interface IndexedClass {
	declaration: ClassDeclaration;
	/** The decorators of the class imported from an `@nestjs/…` package, in source order. */
	decorators: IndexedDecorator[];
	/** One per place a module lists the class in one of its arrays, provider objects left out. */
	listings: ModuleListing[];
	/** The token of each parameter of the constructor the class declares itself. */
	parameters: InjectedToken[];
	/** The scope `@Injectable` or `@Controller` declares, `null` when the class has neither. */
	scope: InjectionScope | null;
	token: TokenIdentity;
}

export interface IndexedDecorator {
	/** The name the package exports the decorator under. */
	name: string;
	/** The `@nestjs/…` module specifier the decorator is imported from. */
	package: string;
}

/** A class decorated with `@Module`, with what it declares in the model of the module metadata reader. */
export interface IndexedModule {
	/** `false` when a part of the module could not be read: the absence of a token from it means nothing. */
	complete: boolean;
	definition: ModuleDefinition<SourcedEntry>;
	token: TokenIdentity;
}

/**
 * The NestJS modules of a TypeScript program and the classes of its
 * project. Tokens are those of the program reader: a declaration carries its
 * file, so a token of one file finds the same class or module from any other.
 */
export interface ModuleIndex {
	/** The class a token is, `null` when the token is not a class of the project. */
	classOf: (token: TokenIdentity) => IndexedClass | null;
	/** The module a token is, `null` when the token is not a module class of the project. */
	moduleOf: (token: TokenIdentity) => IndexedModule | null;
	/** Every module of the project, in the order of the files of the program. */
	modules: IndexedModule[];
	/** Every provider object a module registers under a token, in the `providers` of any module. */
	registrations: (token: TokenIdentity) => ProviderRegistration[];
}

export interface ModuleListing {
	/** The module that lists the class. */
	module: TokenIdentity;
	role: ModuleRole;
}

export type ModuleRole = "controllers" | "exports" | "imports" | "providers";

export interface ProviderRegistration {
	/** The module whose `providers` hold the provider object. */
	module: TokenIdentity;
	provider: SourcedProviderEntry;
}
