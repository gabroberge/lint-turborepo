import type { TypeScript } from "@gabroberge/typescript-ast";
import { isStatic } from "@gabroberge/typescript-ast";
import type { ClassElement } from "typescript";

/** Static members, static blocks, and empty elements do not declare instance properties. */
export function isNonInstanceMember(ts: TypeScript, member: ClassElement): boolean {
	return ts.isSemicolonClassElement(member) || ts.isClassStaticBlockDeclaration(member) || isStatic(ts, member);
}
