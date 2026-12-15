import { defaultConfiguration } from "./default-configuration";
import { isSet } from "./is-set";
import type { UserConfig } from "./user-config";

/** The encapsulation pattern, where the deprecated `encapsulatedFolderNameForBarrelLess` wins when set. */
export function encapsulationPattern(userConfig: UserConfig): RegExp | string {
	if (isSet(userConfig.encapsulatedFolderNameForBarrelLess)) {
		return userConfig.encapsulatedFolderNameForBarrelLess;
	}

	return userConfig.encapsulationPattern ?? defaultConfiguration.encapsulationPattern;
}
