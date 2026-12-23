import type { ImportBinding } from "@gabroberge/oxlint-estree";
import {
	exportedName,
	importBinding,
	isTypeOnlyImport,
	nonComputedMemberName,
	unwrapExpression,
	variableInScope
} from "@gabroberge/oxlint-estree";
import type { ESTree, SourceCode } from "@oxlint/plugins";

import type { CalleeIdentity } from "../model/callee-identity";

const UNKNOWN: CalleeIdentity = { kind: "unknown" };

/**
 * What the callee of a call names, read from the file alone, through
 * transparent wrappers. A name no declaration of the file binds is a global.
 *
 * Resolves names in scope: call it while visiting.
 */
export function calleeIdentityOf(sourceCode: SourceCode, callee: ESTree.Expression): CalleeIdentity {
	const members: string[] = [];
	let current: ESTree.Node = unwrapExpression(callee);

	while (current.type === "MemberExpression") {
		const member = nonComputedMemberName(current);
		if (member === null) {
			return UNKNOWN;
		}

		members.unshift(member);
		current = unwrapExpression(current.object);
	}

	if (current.type !== "Identifier") {
		return UNKNOWN;
	}

	const variable = variableInScope(sourceCode.getScope(current), current.name);
	if (variable === null || variable.defs.length === 0) {
		return { kind: "global", members, name: current.name };
	}

	const binding = importBinding(variable);
	if (binding === null || isTypeOnlyImport(binding)) {
		return UNKNOWN;
	}

	return importIdentity(binding, members);
}

function importIdentity(binding: ImportBinding, members: readonly string[]): CalleeIdentity {
	const source = binding.declaration.source.value;
	const { specifier } = binding;

	if (specifier.type === "ImportDefaultSpecifier") {
		return { kind: "import", members: [...members], name: "default", source };
	}

	if (specifier.type === "ImportSpecifier") {
		return namedIdentity(exportedName(specifier.imported), members, source);
	}

	const [name, ...rest] = members;

	return namedIdentity(name ?? null, rest, source);
}

function namedIdentity(name: string | null, members: readonly string[], source: string): CalleeIdentity {
	if (name === null) {
		return UNKNOWN;
	}

	return { kind: "import", members: [...members], name, source };
}
