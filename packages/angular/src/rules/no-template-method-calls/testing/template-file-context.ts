import type { Context } from "@oxlint/plugins";

/** The context of a template file linted from `cwd`, whose config sets `parserOptions`. */
export function templateFileContext(cwd: string, parserOptions?: Readonly<Record<string, unknown>>): Context {
	return { cwd, languageOptions: { parserOptions } } as unknown as Context;
}
