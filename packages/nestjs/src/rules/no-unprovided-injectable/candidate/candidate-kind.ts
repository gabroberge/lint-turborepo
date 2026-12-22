import type { ESTree, SourceCode } from "@oxlint/plugins";

import { NEST_COMMON, nestDecorator } from "../../../nest-decorator";

export type CandidateKind = "controller" | "provider";

/** The decorators of a class that a module registers in `providers`, by the package that exports them. */
const PROVIDER_DECORATORS: ReadonlyMap<string, string> = new Map([
	["@nestjs/common", "Injectable"],
	["@nestjs/graphql", "Resolver"],
	["@nestjs/websockets", "WebSocketGateway"]
]);

/**
 * What a class declaration has to be registered as, from its decorators
 * alone: a `controller` under `@Controller()`, a `provider` under
 * `@Injectable()`, `@Resolver()` or `@WebSocketGateway()`, each bound to the
 * value import of its NestJS package. `null` for any other class, and for
 * one that is abstract, without a name, or the default export of its file,
 * which other files import under names of their own.
 */
export function candidateKind(sourceCode: SourceCode, node: ESTree.Class): CandidateKind | null {
	if (node.id === null || node.abstract === true || node.parent.type === "ExportDefaultDeclaration") {
		return null;
	}

	const decorators = node.decorators.flatMap((decorator) => {
		const resolved = nestDecorator(sourceCode, decorator);
		if (resolved === null) {
			return [];
		}

		return [resolved];
	});
	if (decorators.some((decorator) => decorator.package === NEST_COMMON && decorator.name === "Controller")) {
		return "controller";
	}

	if (decorators.some((decorator) => PROVIDER_DECORATORS.get(decorator.package) === decorator.name)) {
		return "provider";
	}

	return null;
}
