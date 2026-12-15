import {
	collidingEncapsulationSettings,
	collidingEntrySettings,
	missingModulesWithoutAutoTagging,
	noEntryPointsFound,
	taggingAndModules
} from "../error";
import { isSet } from "./is-set";
import type { UserConfig } from "./user-config";

/** Throw Sheriff's error for the first combination of settings that Sheriff rejects in `userConfig`. */
export function assertValidConfig(userConfig: UserConfig): void {
	if (userConfig.tagging !== undefined && userConfig.modules !== undefined) {
		throw taggingAndModules();
	}

	if (userConfig.autoTagging === false && userConfig.modules === undefined && userConfig.tagging === undefined) {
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
}
