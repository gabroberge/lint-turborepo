import { unwrapExpression } from "@gabroberge/typescript-ast";
import type { ClassDeclaration, Expression } from "typescript";

import { NEST_COMMON, typedNestDecorators } from "../../nest-decorator";
import type { ModuleDefinition } from "../model/module-definition";
import type { ModuleMetadata } from "../model/module-metadata";
import { unresolvedMetadata } from "../policy/unresolved-metadata";
import { literalMetadata } from "./literal-metadata";
import type { ProgramReader } from "./program-reader";
import type { SourcedEntry } from "./sourced-entry";
import { staticMethodMetadata } from "./static-method-metadata";
import { staticMethods } from "./static-methods";

/**
 * What a class of a TypeScript program decorated with `@Module` from
 * `@nestjs/common` declares, or `null` for any other class: the counterpart
 * of `moduleDefinitionOf`, in the same model. Names are read as what they
 * are bound to in any file of the program, so every declaration carries its
 * file. Static methods a base class may bring leave `dynamicResolved` false.
 */
export function classModuleDefinition(
	reader: ProgramReader,
	declaration: ClassDeclaration
): ModuleDefinition<SourcedEntry> | null {
	const { checker, ts } = reader;
	const decorator = typedNestDecorators(ts, checker, declaration).find(
		(candidate) => candidate.package === NEST_COMMON && candidate.name === "Module"
	);
	if (decorator === undefined) {
		return null;
	}

	const methods = staticMethods(ts, declaration).map((method) => staticMethodMetadata(reader, declaration, method));
	const extended =
		declaration.heritageClauses?.some((clause) => clause.token === ts.SyntaxKind.ExtendsKeyword) ?? false;

	return {
		decorator: decoratorMetadata(reader, decorator.arguments),
		dynamic: methods.flatMap((method) => method.metadata),
		dynamicResolved: !extended && methods.every((method) => method.resolved)
	};
}

function decoratorMetadata(reader: ProgramReader, args: readonly Expression[]): ModuleMetadata<SourcedEntry> {
	const { ts } = reader;
	const [argument] = args;
	if (argument === undefined || ts.isSpreadElement(argument)) {
		return unresolvedMetadata();
	}

	const options = unwrapExpression(ts, argument);
	if (!ts.isObjectLiteralExpression(options)) {
		return unresolvedMetadata();
	}

	return literalMetadata(reader, options);
}
