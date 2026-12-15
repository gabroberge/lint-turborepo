import type { DependencyRulesConfig, ModuleConfig, SheriffConfig } from "./sheriff-config";

/**
 * A config as `sheriff.config.ts` exports it. Nothing checks its type, so `depRules` may be missing, and the
 * deprecated options are still honored.
 */
export interface UserConfig extends Omit<
	SheriffConfig,
	"depRules" | "encapsulatedFolderNameForBarrelLess" | "tagging"
> {
	depRules?: DependencyRulesConfig;
	encapsulatedFolderNameForBarrelLess?: string;
	tagging?: ModuleConfig;
}
