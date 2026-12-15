import type { DependencyRulesConfig, ModuleConfig } from "./sheriff-config";

/** `sheriff.config.ts` merged over the defaults, with only what the rules read. */
export interface Configuration {
	autoTagging: boolean;
	barrelFileName: string;
	depRules: DependencyRulesConfig;
	enableBarrelLess: boolean;
	encapsulationPattern: RegExp | string;
	excludeRoot: boolean;
	ignoreFileExtensions: string[];
	/** The project has no `sheriff.config.ts`: dependency rules are off, encapsulation uses the defaults. */
	isConfigFileMissing: boolean;
	modules: ModuleConfig;
}
