import type { PropertyRead, SafePropertyRead } from "@angular/compiler";
import { ImplicitReceiver, ThisReceiver } from "@angular/compiler";
import type ts from "typescript";

import { receiverType } from "./receiver-type";
import type { TemplateScope } from "./template-scope";

/** The type a property read looks its name up on: the component for a bare name or `this`, else its receiver. */
export function ownerType(ast: PropertyRead | SafePropertyRead, scope: TemplateScope): ts.Type | null {
	if (ast.receiver instanceof ImplicitReceiver || ast.receiver instanceof ThisReceiver) {
		return scope.componentType;
	}

	return receiverType(ast.receiver, scope);
}
