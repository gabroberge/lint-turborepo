import type { Context, ESTree, Suggestion } from "@oxlint/plugins";

import type { InjectionSite } from "../../injection-site";
import { injectionSites } from "../../injection-site";
import { removeInject } from "./fix/remove-inject";
import type { RedundantInject } from "./inject/redundant-inject";
import { redundantInject } from "./inject/redundant-inject";

export function checkClass(context: Context, node: ESTree.Class): void {
	// TypeScript emits the parameter types of an undecorated class only while
	// one of its constructor parameters is decorated.
	if (node.decorators.length === 0) {
		return;
	}

	for (const site of injectionSites(node)) {
		checkSite(context, site);
	}
}

function checkSite(context: Context, site: InjectionSite): void {
	// A property is injected only when it is decorated.
	if (site.target === "property") {
		return;
	}

	const redundant = redundantInject(context.sourceCode, site);
	if (redundant === null) {
		return;
	}

	const data = { decorator: context.sourceCode.getText(redundant.decorator) };

	context.report({
		data,
		messageId: "redundantInject",
		node: redundant.decorator,
		suggest: suggestions(context, redundant, data)
	});
}

function suggestions(context: Context, redundant: RedundantInject, data: Record<string, string>): Suggestion[] {
	if (!redundant.removable) {
		return [];
	}

	return [
		{
			data,
			fix: (fixer) => removeInject(fixer, context.sourceCode, redundant.decorator),
			messageId: "removeInject"
		}
	];
}
