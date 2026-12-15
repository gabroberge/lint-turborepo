import { assertValidConfig } from "./assert-valid-config";
import type { Configuration } from "./configuration";
import { defaultConfiguration } from "./default-configuration";
import { encapsulationPattern } from "./encapsulation-pattern";
import { ignoredExtensions } from "./ignored-extensions";
import type { UserConfig } from "./user-config";

/** Validate a user config the way Sheriff does, resolve its deprecated aliases and merge it over the defaults. */
export function parseConfig(userConfig: UserConfig): Configuration {
	assertValidConfig(userConfig);

	return {
		autoTagging: userConfig.autoTagging ?? defaultConfiguration.autoTagging,
		barrelFileName: userConfig.barrelFileName ?? defaultConfiguration.barrelFileName,
		depRules: userConfig.depRules ?? defaultConfiguration.depRules,
		enableBarrelLess: userConfig.enableBarrelLess ?? defaultConfiguration.enableBarrelLess,
		encapsulationPattern: encapsulationPattern(userConfig),
		excludeRoot: userConfig.excludeRoot ?? defaultConfiguration.excludeRoot,
		ignoreFileExtensions: ignoredExtensions(userConfig.ignoreFileExtensions),
		isConfigFileMissing: false,
		modules: userConfig.modules ?? userConfig.tagging ?? defaultConfiguration.modules
	};
}
