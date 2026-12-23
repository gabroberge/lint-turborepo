import type { MethodCall, Reach, ValueTrace } from "../../../application-bootstrap";
import { plainTrace } from "./plain-trace";

/** A call of `method`, reached as `reach` says, whose result is traced as `result`. */
export function plainCall(
	method: string,
	reach: Reach = { kind: "always" },
	result: ValueTrace = plainTrace()
): MethodCall {
	return { method, node: null, reach, result: () => result };
}
