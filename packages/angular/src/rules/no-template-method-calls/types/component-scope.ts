import type { ESTree } from "@oxlint/plugins";

import { elementTypes } from "./element-types";
import type { TemplateScope } from "./template-scope";
import type { TypeServices } from "./type-services";

/** What the templates of `component` are typed against, before the template's own names are bound. */
export type ComponentScope = Omit<TemplateScope, "bound">;

/** The scope of the component class `component`, from the type services of its file. */
export function componentScope(services: TypeServices, component: ESTree.Class): ComponentScope {
	return {
		checker: services.checker,
		componentType: services.checker.getTypeAtLocation(services.tsNode(component)),
		elementType: elementTypes(services.checker)
	};
}
