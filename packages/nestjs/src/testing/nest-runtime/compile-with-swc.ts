import { transformSync } from "@swc/core";
import { readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

import type { ModuleFormat } from "./module-format";

const MODULE_TYPES = { commonjs: "commonjs", esm: "es6" } as const;

/**
 * Compile `files`, the TypeScript files of one directory, into `outDir` with
 * SWC, as a Nest application is built: legacy decorators with their metadata,
 * one `.js` file per source.
 */
export function compileWithSwc(files: readonly string[], outDir: string, format: ModuleFormat): void {
	for (const file of files) {
		const { code } = transformSync(readFileSync(file, "utf8"), {
			configFile: false,
			filename: file,
			jsc: {
				keepClassNames: true,
				parser: { decorators: true, syntax: "typescript" },
				target: "es2022",
				transform: { decoratorMetadata: true, legacyDecorator: true }
			},
			module: { type: MODULE_TYPES[format] },
			swcrc: false
		});

		writeFileSync(join(outDir, `${basename(file, ".ts")}.js`), code);
	}
}
