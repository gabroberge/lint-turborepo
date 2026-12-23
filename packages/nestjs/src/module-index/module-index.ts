import type { ClassDeclaration } from "typescript";

import type { InjectionScope } from "../injection-scope";
import type {
	InjectedToken,
	ModuleDefinition,
	SourcedEntry,
	SourcedProviderEntry,
	TokenIdentity
} from "../module-metadata";

/** A class of the project that an enhancer decorator names, on a class or on one of its methods. */
export interface AppliedEnhancer {
	decorator: EnhancerDecorator;
	/** The class written as an argument of the decorator. */
	token: TokenIdentity;
}

/**
 * One place of the project that has Nest instantiate a class through its
 * constructor:
 *
 * - `module`: a module names the class in `controllers` or `providers`, or
 *   as the `useClass` of a provider object of its `providers`;
 * - `enhancer`: an enhancer decorator names the class on `host` or on one of
 *   its methods, and a module has Nest instantiate `host`.
 */
export type ClassInstantiation =
	| { decorator: EnhancerDecorator; host: TokenIdentity; kind: "enhancer" }
	| { kind: "module"; module: TokenIdentity; role: InstantiationRole };

/** A decorator of `@nestjs/common` whose arguments are enhancers: classes Nest instantiates, or instances. */
export type EnhancerDecorator = "UseFilters" | "UseGuards" | "UseInterceptors" | "UsePipes";

/** What the index knows of a class declared in a file of the project. */
export interface IndexedClass {
	declaration: ClassDeclaration;
	/** The decorators of the class imported from an `@nestjs/…` package, in source order. */
	decorators: IndexedDecorator[];
	/** The classes of the project its enhancer decorators name, those of its methods included, in source order. */
	enhancers: AppliedEnhancer[];
	/** One per place that has Nest instantiate the class, modules first. */
	instantiations: ClassInstantiation[];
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

export type InstantiationRole = "controllers" | "providers" | "useClass";

/**
 * The NestJS modules of a TypeScript program and the classes of its
 * project. Tokens are those of the program reader: a declaration carries its
 * file, so a token of one file finds the same class or module from any other.
 */
export interface ModuleIndex {
	/** Every provider object that names a token with `useExisting`, in the `providers` of any module. */
	aliases: (token: TokenIdentity) => ProviderRegistration[];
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
