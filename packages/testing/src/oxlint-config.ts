/** The content of an Oxlint config file that loads one JS plugin and turns on `rules` alone. */
export function oxlintConfig(plugin: string, rules: Readonly<Record<string, unknown>>): string {
	return JSON.stringify({
		categories: {
			correctness: "off",
			nursery: "off",
			pedantic: "off",
			perf: "off",
			restriction: "off",
			style: "off",
			suspicious: "off"
		},
		jsPlugins: [plugin],
		rules
	});
}
