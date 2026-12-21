import type { Call, SafeCall } from "@angular/compiler";

import { templateCalls } from "../template/template-calls";
import { elementTypes } from "../types/element-types";
import type { TemplateScope } from "../types/template-scope";
import { hostSource } from "./typed-host";

export interface HostTemplate {
	calls: (Call | SafeCall)[];
	scope: TemplateScope;
}

const elementType = elementTypes(hostSource.checker);
const componentType = hostSource.typeOf("Host");

/** The calls of `template`, in collecting order, and the scope that types them against `Host`. */
export function hostTemplate(template: string): HostTemplate {
	const { bound, calls } = templateCalls(template, "host.html");

	return { calls, scope: { bound, checker: hostSource.checker, componentType, elementType } };
}
