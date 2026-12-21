import type { AST } from "@angular/compiler";
import { TmplAstLetDeclaration, TmplAstReference, TmplAstVariable } from "@angular/compiler";
import type ts from "typescript";

import { letType } from "./let-type";
import { referenceType } from "./reference-type";
import type { TemplateEntity } from "./template-entity";
import type { TemplateScope } from "./template-scope";
import { variableType } from "./variable-type";

/** The type of a name the template declares, read by `read`. */
export function entityType(entity: TemplateEntity, read: AST, scope: TemplateScope): ts.Type | null {
	if (entity instanceof TmplAstLetDeclaration) {
		return letType(entity, read, scope);
	}

	if (entity instanceof TmplAstVariable) {
		return variableType(entity, scope);
	}

	if (entity instanceof TmplAstReference) {
		return referenceType(entity, scope);
	}

	return null;
}
