import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { InjectionSite } from "../../../injection-site";
import { NEST_COMMON, nestDecorator } from "../../../nest-decorator";
import { typeToken } from "../type/type-token";

export interface RedundantInject {
	decorator: ESTree.Decorator;
	/** Whether the file shows that the type alone gives Nest the same token. */
	removable: boolean;
}

/**
 * The `@Inject(X)` of a site typed `X`, alone or with type arguments, where
 * `Inject` is the `@nestjs/common` export and `X` a plain name. `null` when
 * the site has none, and when the file declares `X` as something other than
 * a class value, so that the type would not give Nest the token.
 */
export function redundantInject(sourceCode: SourceCode, site: InjectionSite): RedundantInject | null {
	const typeName = plainTypeName(site.type);
	if (typeName === null) {
		return null;
	}

	const decorator = site.decorators.find((candidate) => injectsName(sourceCode, candidate, typeName.name));
	if (decorator === undefined) {
		return null;
	}

	const token = typeToken(sourceCode, typeName);
	if (token === "other") {
		return null;
	}

	return { decorator, removable: token === "class" };
}

function injectsName(sourceCode: SourceCode, decorator: ESTree.Decorator, name: string): boolean {
	const resolved = nestDecorator(sourceCode, decorator);
	if (resolved?.package !== NEST_COMMON || resolved.name !== "Inject" || resolved.arguments.length !== 1) {
		return false;
	}

	const [token] = resolved.arguments;

	return token?.type === "Identifier" && token.name === name;
}

function plainTypeName(type: ESTree.TSType | null): ESTree.IdentifierReference | null {
	if (type?.type !== "TSTypeReference" || type.typeName.type !== "Identifier") {
		return null;
	}

	return type.typeName;
}
