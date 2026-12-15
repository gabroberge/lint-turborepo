import type { ESLint, Linter } from "eslint";
import tseslint from "typescript-eslint";

/** An ESLint config that parses TypeScript files and turns on rules of `plugin`, keyed by name without the namespace. */
export function pluginConfig(
	namespace: string,
	plugin: ESLint.Plugin,
	rules: Readonly<Record<string, Linter.RuleEntry>>
): Linter.Config {
	return {
		files: ["**/*.ts"],
		languageOptions: {
			parser: tseslint.parser,
			parserOptions: {
				ecmaVersion: "latest",
				sourceType: "module"
			},
			sourceType: "module"
		},
		plugins: {
			[namespace]: plugin
		},
		rules: Object.fromEntries(Object.entries(rules).map(([name, entry]) => [`${namespace}/${name}`, entry]))
	};
}
