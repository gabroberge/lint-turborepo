// Exposes typescript-eslint rules that Oxlint does not implement natively, so they can be loaded through `jsPlugins`.
// The package is imported through `typescript-eslint` because Bun does not hoist `@typescript-eslint/eslint-plugin`.
import tseslint from "typescript-eslint";

const { rules } = tseslint.plugin;

/**
 * `naming-convention` reads parser services even when no selector uses type information, and Oxlint does not
 * provide them. Without a program, the rule only skips the `types` option and falls back to default compiler
 * options for quoted property names, neither of which the repository's configuration relies on.
 */
function withoutTypeInformation(rule) {
	const parserServices = {
		esTreeNodeToTSNodeMap: new WeakMap(),
		program: null,
		tsNodeToESTreeNodeMap: new WeakMap()
	};

	return {
		...rule,
		create(context) {
			const sourceCode = forward(context.sourceCode, { parserServices });

			return rule.create(forward(context, { sourceCode }));
		}
	};
}

// The proxy target is a blank object: Oxlint defines some properties as non-configurable, and a proxy cannot report
// another value for those on its own target.
function forward(target, overrides) {
	return new Proxy(
		{},
		{
			get(_blank, property) {
				if (Object.hasOwn(overrides, property)) {
					return overrides[property];
				}

				const value = Reflect.get(target, property);

				if (typeof value === "function") {
					return value.bind(target);
				}

				return value;
			}
		}
	);
}

export default {
	meta: { name: "typescript-eslint-js" },
	rules: {
		"naming-convention": withoutTypeInformation(rules["naming-convention"]),
		"sort-type-constituents": rules["sort-type-constituents"]
	}
};
