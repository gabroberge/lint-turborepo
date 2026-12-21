import type { Context } from "@oxlint/plugins";

/** ESLint's language options, which carry the `parserOptions` Oxlint's types leave out. */
interface ESLintLanguageOptions {
	parserOptions?: Readonly<Record<string, unknown>>;
}

/**
 * The typed `parserOptions` to parse the component file `filePath` with: the
 * template file's own, when they set `project` or `projectService`, so its
 * component shares the program of the TypeScript files; otherwise the
 * project service from the working directory.
 */
export function typedParserOptions(context: Context, filePath: string): Record<string, unknown> {
	const options = (context.languageOptions as ESLintLanguageOptions).parserOptions ?? {};

	if (options["project"] !== undefined || options["projectService"] !== undefined) {
		return { ...options, filePath };
	}

	return { filePath, projectService: true, tsconfigRootDir: context.cwd };
}
