/** The paths of the importing and imported modules and files, handed to a function rule matcher. */
export interface DependencyCheckContext {
	fromFilePath: string;
	fromModulePath: string;
	toFilePath: string;
	toModulePath: string;
}

/** The tags each tag, or wildcard over tags, may depend on. */
export type DependencyRulesConfig = Record<string, RuleMatcher | RuleMatcher[]>;

export type IgnoreFileExtensions = string[] | ((defaults: string[]) => string[]);

/** The path segment a module config key matched, and the groups of a regular expression key. */
export interface MatcherContext {
	regexMatch?: RegExpMatchArray | null;
	segment: string;
}

/** Path matchers, nested or not, with the tags of the modules they match. */
export interface ModuleConfig {
	[pathMatcher: string]: ModuleConfig | TagConfigValue;
}

/** A tag, or a wildcard over tags, that the importing tag may depend on; or a function that decides; `null` allows nothing. */
export type RuleMatcher = RuleMatcherFn | string | null;

export interface RuleMatcherContext extends DependencyCheckContext {
	from: string;
	to: string;
}

export type RuleMatcherFn = (context: RuleMatcherContext) => boolean;

/**
 * The shape of `sheriff.config.ts`, the same contract as Sheriff's `SheriffConfig`.
 *
 * Only the options that affect linting change what the rules report: `entryFile`, `entryPoints`, `log`,
 * `showWarningOnBarrelCollision` and `version` are accepted and validated like Sheriff does, then ignored.
 */
export interface SheriffConfig {
	/** Assign the tag `noTag` to modules that `modules` does not tag. Defaults to `true`. */
	autoTagging?: boolean;
	/** The file that makes a directory a barrel module and is its only public entry. Defaults to `index.ts`. */
	barrelFileName?: string;
	/** Which tags each tag may depend on. */
	depRules: DependencyRulesConfig;
	/** Make the directories listed in `modules` modules even without a barrel file. */
	enableBarrelLess?: boolean;
	/** @deprecated Use `encapsulationPattern`. */
	encapsulatedFolderNameForBarrelLess?: string;
	/**
	 * The files of a barrel-less module that other modules cannot import: a path prefix inside the module, or a
	 * regular expression tested against that path. Defaults to `internal`.
	 */
	encapsulationPattern?: RegExp | string;
	entryFile?: string;
	entryPoints?: Record<string, string>;
	/** Remove the implicit root module from the encapsulation check. */
	excludeRoot?: boolean;
	/** Import extensions that are never resolved, either replacing the defaults or derived from them. */
	ignoreFileExtensions?: IgnoreFileExtensions;
	log?: boolean;
	/** The module directories and their tags. */
	modules?: ModuleConfig;
	/** @deprecated No warning is shown. */
	showWarningOnBarrelCollision?: boolean;
	/** @deprecated Use `modules`. */
	tagging?: ModuleConfig;
	version?: number;
}

/** The tag or tags of a module, or a function computing them from the placeholders of its path. */
export type TagConfigValue = string[] | TagMatcherFn<string[] | string> | string;

export type TagMatcherFn<ReturnType extends string[] | string> = (
	placeholders: Record<string, string>,
	context: MatcherContext
) => ReturnType;
