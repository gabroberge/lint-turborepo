import ts from "typescript";

/** A compiler host that reads `fileName` as `code`, and every other file from disk. */
export function inMemoryHost(code: string, fileName: string, options: ts.CompilerOptions): ts.CompilerHost {
	const diskHost = ts.createCompilerHost(options);

	return {
		...diskHost,
		fileExists: (file) => file === fileName || diskHost.fileExists(file),
		getSourceFile: (file, languageVersion, ...rest) => {
			if (file === fileName) {
				return ts.createSourceFile(file, code, languageVersion, true);
			}

			return diskHost.getSourceFile(file, languageVersion, ...rest);
		},
		readFile: (file) => {
			if (file === fileName) {
				return code;
			}

			return diskHost.readFile(file);
		}
	};
}
