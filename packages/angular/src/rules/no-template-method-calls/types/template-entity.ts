import type { BoundTarget, DirectiveMeta, PropertyRead, SafePropertyRead } from "@angular/compiler";
import { ImplicitReceiver, ThisReceiver } from "@angular/compiler";

import type { TemplateScope } from "./template-scope";

/** A name the template declares: a `@let`, a variable or a reference. */
export type TemplateEntity = NonNullable<ReturnType<BoundTarget<DirectiveMeta>["getExpressionTarget"]>>;

/** The `@let`, variable or reference a bare name resolves to, or `null` for a component member. */
export function templateEntity(ast: PropertyRead | SafePropertyRead, scope: TemplateScope): TemplateEntity | null {
	if (!(ast.receiver instanceof ImplicitReceiver) || ast.receiver instanceof ThisReceiver) {
		return null;
	}

	return scope.bound.getExpressionTarget(ast);
}
