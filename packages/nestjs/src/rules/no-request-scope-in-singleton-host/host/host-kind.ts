import { importedValue, unwrapExpression } from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { nestDecorator } from "../../../nest-decorator";

/** A class an integration registers once, when the application starts. */
export type HostKind = "schedule" | "strategy";

const SCHEDULE_DECORATORS: ReadonlySet<string> = new Set(["Cron", "Interval", "Timeout"]);

/**
 * What makes a class a singleton host, from the file alone:
 *
 * - `strategy`: it extends the result of a call of `PassportStrategy` of
 *   `@nestjs/passport`;
 * - `schedule`: one of its own instance methods has `@Cron()`,
 *   `@Interval()` or `@Timeout()` of `@nestjs/schedule`.
 *
 * Each name must be bound to its value import, alias and namespace
 * followed. `null` for any other class, one that inherits from a strategy
 * or inherits its scheduled methods included. A class that is both is a
 * `strategy`.
 */
export function hostKind(sourceCode: SourceCode, node: ESTree.Class): HostKind | null {
	if (extendsPassportStrategy(sourceCode, node)) {
		return "strategy";
	}

	if (node.body.body.some((member) => isScheduledMethod(sourceCode, member))) {
		return "schedule";
	}

	return null;
}

function extendsPassportStrategy(sourceCode: SourceCode, node: ESTree.Class): boolean {
	if (node.superClass === null) {
		return false;
	}

	const base = unwrapExpression(node.superClass);
	if (base.type !== "CallExpression") {
		return false;
	}

	const callee = importedValue(sourceCode, unwrapExpression(base.callee));

	return callee?.name === "PassportStrategy" && callee.source === "@nestjs/passport";
}

function isScheduledMethod(sourceCode: SourceCode, member: ESTree.ClassElement): boolean {
	if (member.type !== "MethodDefinition" || member.static || member.kind !== "method") {
		return false;
	}

	return member.decorators.some((decorator) => {
		const resolved = nestDecorator(sourceCode, decorator);

		return resolved?.package === "@nestjs/schedule" && SCHEDULE_DECORATORS.has(resolved.name);
	});
}
