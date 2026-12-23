import { startOf } from "@gabroberge/oxlint-estree";
import type { Context, ESTree } from "@oxlint/plugins";

import type { LintedProgram } from "../../workspace";
import { loadedTypescript } from "../../workspace";
import type { AnnotationForm } from "./annotation/annotation-form";
import type { InjectionCandidate } from "./candidate/injection-candidate";
import type { Cause } from "./message/cause";
import { causeText } from "./message/cause-text";
import { remedyText } from "./message/remedy-text";
import { aliasedClass } from "./type/aliased-class";
import { declaredAs } from "./type/declared-as";
import { typeReferenceAt } from "./type/type-reference-at";

const MESSAGE_IDS: Record<InjectionCandidate["source"], string> = {
	"inject-type": "uninjectableInject",
	type: "uninjectableParameter"
};

export function checkCandidate(context: Context, linted: LintedProgram, candidate: InjectionCandidate): void {
	const cause = causeOf(context, linted, candidate.annotation);
	if (cause === null) {
		return;
	}

	context.report({
		data: { cause: causeText(cause), remedy: remedyText(cause, candidate.source) },
		messageId: MESSAGE_IDS[candidate.source],
		node: reportedNode(candidate)
	});
}

function causeOf(context: Context, linted: LintedProgram, annotation: AnnotationForm): Cause | null {
	const { sourceCode } = context;

	if (annotation.kind === "missing") {
		return { kind: "missing" };
	}

	if (annotation.kind === "not-class") {
		return { kind: "not-class", type: sourceCode.getText(annotation.type) };
	}

	const ts = loadedTypescript();
	const checker = linted.program.getTypeChecker();

	const reference = typeReferenceAt(ts, linted.sourceFile, startOf(annotation.reference));
	if (reference === null) {
		return null;
	}

	const declared = declaredAs(ts, checker, reference.typeName);
	if (declared !== "alias" && declared !== "interface") {
		return null;
	}

	// What is emitted for a class beside `null` or `undefined` depends on `strictNullChecks`,
	// so such a union is left alone; beside an interface or an alias it is never a class.
	if (annotation.nullable) {
		return { kind: "not-class", type: sourceCode.getText(annotation.type) };
	}

	const name = sourceCode.getText(annotation.reference.typeName);
	if (declared === "interface") {
		return { kind: "interface", name };
	}

	return { aliased: aliasedClass(ts, checker, reference.typeName), kind: "alias", name };
}

function reportedNode(candidate: InjectionCandidate): ESTree.Node {
	if (candidate.annotation.kind === "missing") {
		return candidate.node;
	}

	return candidate.annotation.type;
}
