import {
	constantInitializer,
	declaredAnnotation,
	nonComputedMemberName,
	unwrapAwaitedExpression,
	unwrapExpression
} from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import { bootstrapsContainer } from "./bootstraps-container";
import { isContainerType } from "./is-container-type";

const DERIVING_METHODS = new Set(["createNestApplication", "select"]);

/**
 * Whether the file shows that an expression is a Nest container, without
 * type information:
 * - a name or a `this` field annotated with a container type;
 * - a call that bootstraps a container, or `createNestApplication()` or
 *   `select()` called on a container;
 * - a `const` initialized with one of those calls, or with such a `const`.
 *
 * `await` and transparent wrappers are read through. Anything else is not
 * known to be one: a value typed by inference, a `let` without an
 * annotation, a container reached through another object.
 *
 * Resolves names in scope: call it while visiting.
 */
export function isContainer(sourceCode: SourceCode, expression: ESTree.Expression): boolean {
	const node = unwrapAwaitedExpression(expression);
	if (node.type === "CallExpression") {
		return createsContainer(sourceCode, node);
	}

	const type = declaredAnnotation(sourceCode, node);
	if (type !== null && isContainerType(sourceCode, type)) {
		return true;
	}

	if (node.type !== "Identifier") {
		return false;
	}

	const initializer = constantInitializer(sourceCode, node);

	return initializer !== null && isContainer(sourceCode, initializer);
}

function createsContainer(sourceCode: SourceCode, call: ESTree.CallExpression): boolean {
	const callee = unwrapExpression(call.callee);
	if (callee.type !== "MemberExpression") {
		return false;
	}

	const method = nonComputedMemberName(callee);
	if (method !== null && DERIVING_METHODS.has(method)) {
		return isContainer(sourceCode, callee.object);
	}

	return bootstrapsContainer(sourceCode, call);
}
