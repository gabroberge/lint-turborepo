import {
	collidingEncapsulationSettings,
	collidingEntrySettings,
	missingModulesWithoutAutoTagging,
	noEntryPointsFound,
	taggingAndModules
} from "../error";
import type { Configuration } from "./configuration";
import { defaultConfiguration } from "./default-configuration";
import { encapsulationPattern } from "./encapsulation-pattern";
import { ignoredExtensions } from "./ignored-extensions";
import { isSet } from "./is-set";
import type { UserConfig } from "./user-config";

/** Validate a user config the way Sheriff does, resolve its deprecated aliases and merge it over the defaults. */
export function parseConfig(userConfig: UserConfig): Configuration {
	if (userConfig.tagging !== undefined && userConfig.modules !== undefined) {
		throw taggingAndModules();
	}

	const modules = userConfig.modules ?? userConfig.tagging;

	if (userConfig.autoTagging === false && modules === undefined) {
		throw missingModulesWithoutAutoTagging();
	}

	if (userConfig.encapsulationPattern !== undefined && userConfig.encapsulatedFolderNameForBarrelLess !== undefined) {
		throw collidingEncapsulationSettings();
	}

	if (isSet(userConfig.entryFile) && userConfig.entryPoints !== undefined) {
		throw collidingEntrySettings();
	}

	if (userConfig.entryPoints !== undefined && Object.keys(userConfig.entryPoints).length === 0) {
		throw noEntryPointsFound();
	}

	return {
		autoTagging: userConfig.autoTagging ?? defaultConfiguration.autoTagging,
		barrelFileName: userConfig.barrelFileName ?? defaultConfiguration.barrelFileName,
		depRules: userConfig.depRules ?? defaultConfiguration.depRules,
		enableBarrelLess: userConfig.enableBarrelLess ?? defaultConfiguration.enableBarrelLess,
		encapsulationPattern: encapsulationPattern(userConfig),
		excludeRoot: userConfig.excludeRoot ?? defaultConfiguration.excludeRoot,
		ignoreFileExtensions: ignoredExtensions(userConfig.ignoreFileExtensions),
		isConfigFileMissing: false,
		modules: modules ?? defaultConfiguration.modules
	};
}
