import { unwrapAwaitedExpression } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

/**
 * The name of the variable a method is called on: `app` for `app.listen()`
 * and `(await app).listen()`. `null` when the receiver is anything else,
 * such as the call that creates the application.
 */
export function receiverName(call: ESTree.CallExpression): string | null {
	const callee = unwrapAwaitedExpression(call.callee);
	if (callee.type !== "MemberExpression") {
		return null;
	}

	const receiver = unwrapAwaitedExpression(callee.object);
	if (receiver.type !== "Identifier") {
		return null;
	}

	return receiver.name;
}
