import type { Configuration } from "./configuration";
import { defaultIgnoreFileExtensions } from "./default-ignore-file-extensions";

export const defaultConfiguration: Configuration = {
	autoTagging: true,
	barrelFileName: "index.ts",
	depRules: {},
	enableBarrelLess: false,
	encapsulationPattern: "internal",
	excludeRoot: false,
	ignoreFileExtensions: [...defaultIgnoreFileExtensions],
	isConfigFileMissing: false,
	modules: {}
};
