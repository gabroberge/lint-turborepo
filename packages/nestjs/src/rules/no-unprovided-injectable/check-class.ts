import type { Context, ESTree } from "@oxlint/plugins";
import type { ClassDeclaration } from "typescript";

import { classRegistration, holdsApplication, lintedDeclaration } from "../../module-index";
import type { ProgramReader } from "../../module-metadata";
import type { CandidateKind } from "./candidate/candidate-kind";
import { candidateKind } from "./candidate/candidate-kind";
import { mayBeEnhancer } from "./enhancer/may-be-enhancer";
import { mayBeLibraryExport } from "./library/may-be-library-export";
import { applicationReferences } from "./reference/application-references";
import { isValueUse } from "./use/is-value-use";

const MESSAGE_IDS: Record<CandidateKind, string> = { controller: "unlisted", provider: "unprovided" };

export function checkClass(context: Context, node: ESTree.Class): void {
	const kind = candidateKind(context.sourceCode, node);

	// The index of the project is asked for only once the file shows a class a module has to register.
	if (kind === null || node.id === null) {
		return;
	}

	const declared = lintedDeclaration(context, node);
	const indexed = declared?.index.classOf(declared.token) ?? null;
	if (declared === null || indexed === null) {
		return;
	}

	const registration = classRegistration(declared.index, indexed);
	if (registration === "registered" || !holdsApplication(declared.reader)) {
		return;
	}

	if (mayBeUsedUnregistered(declared.reader, indexed.declaration, registration === "unregistered")) {
		return;
	}

	context.report({ data: { name: node.id.name }, messageId: MESSAGE_IDS[kind], node: node.id });
}

/**
 * Whether Nest may use the class with no readable module registering it.
 * `readable` says that every module of the project could be read.
 */
function mayBeUsedUnregistered(reader: ProgramReader, declaration: ClassDeclaration, readable: boolean): boolean {
	const { name } = declaration;
	if (name === undefined) {
		return true;
	}

	const references = applicationReferences(reader, name);
	if (references.length > 0) {
		const handedOver = references.some((reference) => isValueUse(reader.ts, reference));
		if (!readable || handedOver || mayBeEnhancer(reader, declaration)) {
			return true;
		}
	}

	return mayBeLibraryExport(reader, name);
}
