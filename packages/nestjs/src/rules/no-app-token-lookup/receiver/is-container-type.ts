import { importedType } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

const NEST_SCOPE = "@nestjs/";

const CONTAINER_TYPES = new Set([
	"INestApplication",
	"INestApplicationContext",
	"INestMicroservice",
	"ModuleRef",
	"NestExpressApplication",
	"NestFastifyApplication",
	"TestingModule"
]);

/**
 * Whether a type is one of the NestJS container types, alone or with type
 * arguments, bound to its import from an `@nestjs/…` package. A type that
 * only wraps one, as a union does, is not.
 *
 * Resolves names in scope: call it while visiting.
 */
export function isContainerType(sourceCode: SourceCode, type: ESTree.TSType): boolean {
	if (type.type !== "TSTypeReference") {
		return false;
	}

	const imported = importedType(sourceCode, type.typeName);

	return imported?.source.startsWith(NEST_SCOPE) === true && CONTAINER_TYPES.has(imported.name);
}
