import type { PropertyRead, SafePropertyRead } from "@angular/compiler";
import type ts from "typescript";

import { entityType } from "./entity-type";
import { memberType } from "./member-type";
import { ownerType } from "./owner-type";
import { templateEntity } from "./template-entity";
import type { TemplateScope } from "./template-scope";

/**
 * The type of a property read: a name the template declares, a component
 * member read bare or through `this`, or a member of the value it reads from.
 */
export function propertyType(ast: PropertyRead | SafePropertyRead, scope: TemplateScope): ts.Type | null {
	const entity = templateEntity(ast, scope);
	if (entity !== null) {
		return entityType(entity, ast, scope);
	}

	const owner = ownerType(ast, scope);
	if (owner === null) {
		return null;
	}

	return memberType(scope.checker, owner, ast.name);
}
