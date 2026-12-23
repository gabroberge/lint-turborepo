import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname } from "node:path";
import { compileFunction } from "node:vm";

import type { TypeScript } from "../typescript";
import type { UserConfig } from "./user-config";

interface CommonJsModule {
	exports: { config?: UserConfig };
}

type CommonJsWrapper = (
	exports: object,
	require: NodeJS.Require,
	module: CommonJsModule,
	filename: string,
	dirname: string
) => void;

/** The `config` export of `configFile`, transpiled to CommonJS and run like Sheriff does. */
export function evaluateConfigFile(ts: TypeScript, configFile: string): UserConfig | undefined {
	const { outputText } = ts.transpileModule(readFileSync(configFile, "utf8"), {
		compilerOptions: { module: ts.ModuleKind.CommonJS }
	});
	const module: CommonJsModule = { exports: {} };
	const run = compileFunction(outputText, ["exports", "require", "module", "__filename", "__dirname"], {
		filename: configFile
	}) as CommonJsWrapper;

	run(module.exports, createRequire(configFile), module, configFile, dirname(configFile));

	return module.exports.config;
}
