// Exposes ESLint core rules that Oxlint does not implement natively, so they can be loaded through `jsPlugins`.
import { builtinRules } from "eslint/use-at-your-own-risk";

const ruleNames = ["lines-between-class-members", "no-octal"];

export default {
	meta: { name: "eslint-core" },
	rules: Object.fromEntries(ruleNames.map((name) => [name, builtinRules.get(name)]))
};
