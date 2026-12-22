import type { Context } from "@oxlint/plugins";

import { importAsValue } from "./fix/import-as-value";
import type { InjectionSite } from "./site/injection-site";
import type { TokenSource } from "./token/token-source";
import { tokenSource } from "./token/token-source";
import { typeOnlyReference } from "./type/type-only-reference";

const MESSAGE_IDS: Record<Exclude<TokenSource, "decorator">, string> = {
	"inject-type": "typeOnlyInject",
	type: "typeOnlyParameter"
};

export function checkSite(context: Context, site: InjectionSite): void {
	const { sourceCode } = context;

	const source = tokenSource(sourceCode, site.decorators);
	if (source === "decorator") {
		return;
	}

	// Nest injects a property only when it is decorated.
	if (source === "type" && site.target === "property") {
		return;
	}

	const reference = typeOnlyReference(sourceCode, site.type);
	if (reference === null) {
		return;
	}

	context.report({
		data: { name: sourceCode.getText(reference.name), target: site.target },
		messageId: MESSAGE_IDS[source],
		node: reference.name,
		suggest: [
			{
				data: { name: reference.binding.specifier.local.name },
				fix: (fixer) => importAsValue(fixer, sourceCode, reference.binding),
				messageId: "importAsValue"
			}
		]
	});
}
