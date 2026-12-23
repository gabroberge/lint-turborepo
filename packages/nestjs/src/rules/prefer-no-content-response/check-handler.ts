import { startOf } from "@gabroberge/oxlint-estree";
import type { Context } from "@oxlint/plugins";

import type { RouteHandler } from "../../controller-routes";
import { lintedProgram, loadedTypescript } from "../../workspace";
import { methodDeclarationAt } from "./declaration/method-declaration-at";
import { respondsOtherwise } from "./response/responds-otherwise";
import { annotatedWithContent } from "./return/annotated-with-content";
import { returnsNoContent } from "./return/returns-no-content";
import { declaresStatus } from "./status/declares-status";
import { defaultStatus } from "./status/default-status";

export function checkHandler(context: Context, handler: RouteHandler, statusDecorators: ReadonlySet<string>): void {
	const { sourceCode } = context;
	const method = handler.node;

	const [route] = handler.routes;
	if (route === undefined) {
		return;
	}

	if (declaresStatus(sourceCode, method.decorators, statusDecorators) || respondsOtherwise(sourceCode, method)) {
		return;
	}

	if (annotatedWithContent(sourceCode, method.value.returnType?.typeAnnotation ?? null)) {
		return;
	}

	// The program of the project is asked for only once a handler is left that the file does not decide.
	const linted = lintedProgram(context);
	if (linted === null) {
		return;
	}

	const ts = loadedTypescript();
	const declaration = methodDeclarationAt(ts, linted.sourceFile, startOf(method.key));
	if (declaration === null || !returnsNoContent(ts, linted.program.getTypeChecker(), declaration)) {
		return;
	}

	context.report({
		data: { handler: sourceCode.getText(method.key), status: String(defaultStatus(route.method)) },
		messageId: "noContent",
		node: method.key
	});
}
