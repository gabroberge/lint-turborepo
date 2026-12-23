import { declarationReferences, unwrapExpression } from "@gabroberge/typescript-ast";
import type { CallExpression, Expression, Identifier, Node, SignatureDeclaration } from "typescript";

import type { ProgramReader } from "../../module-metadata";
import type { Reach } from "../model/reach";
import type { ValueTrace } from "../model/value-trace";
import { isNestPackage } from "../policy/is-nest-package";
import type { HandoffOutcome } from "../policy/traced-occurrences";
import { tracedOccurrences } from "../policy/traced-occurrences";
import { calleeIdentityOf } from "./callee-identity-of";
import { parameterReferences } from "./parameter-references";
import { projectFunction } from "./project-function";
import { registrationsOf } from "./registrations-of";
import { relativeReach } from "./relative-reach";
import { valueUse } from "./value-use";

interface ProgramTree {
	call: CallExpression;
	callee: Expression;
	fn: SignatureDeclaration;
	node: Node;
	target: Identifier;
}

const ESCAPED: HandoffOutcome = { kind: "escaped" };

/**
 * What the code does with the value `occurrences` evaluate to, read from a
 * program: the counterpart of the ESTree reader of the same name, with the
 * same contract. A function the value is handed to is looked for in every
 * file of the project, imports and re-exports followed; one that has no
 * body there makes the value escape.
 */
export function tracedValue(
	reader: ProgramReader,
	anchor: Node,
	occurrences: readonly Node[]
): ValueTrace<CallExpression> {
	const followed = new Set<Identifier>();

	return tracedOccurrences<ProgramTree>(
		{
			closure: (fn, uses) => ({
				registrations: registrationsOf(reader, anchor, fn),
				trace: tracedValue(reader, fn, uses)
			}),
			handoff: (call, index, reach) => handoffOutcome(reader, call, index, reach),
			isNestClass: (callee) => isNestPackage(calleeIdentityOf(reader, callee)),
			position: (node) => relativeReach(reader.ts, anchor, node),
			result: (call) => tracedValue(reader, call, [call]),
			stored: (name) => storedReferences(reader, followed, name),
			use: (node) => valueUse(reader.ts, node)
		},
		occurrences
	);
}

function handoffOutcome(reader: ProgramReader, call: CallExpression, index: number, reach: Reach): HandoffOutcome {
	const callee = unwrapExpression(reader.ts, call.expression);
	if (isNestPackage(calleeIdentityOf(reader, callee))) {
		return { kind: "ignored" };
	}

	if (!reader.ts.isIdentifier(callee)) {
		return ESCAPED;
	}

	const fn = projectFunction(reader, callee);
	if (fn === null) {
		return ESCAPED;
	}

	const references = parameterReferences(reader, fn, index);
	if (references === null) {
		return ESCAPED;
	}

	return {
		handoff: {
			key: `${fn.getSourceFile().fileName}:${fn.getStart()}`,
			name: callee.text,
			reach,
			read: () => tracedValue(reader, fn, references)
		},
		kind: "handoff",
		late: false
	};
}

/** The references to follow for a value a `const` named `name` holds: none when they are already followed. */
function storedReferences(reader: ProgramReader, followed: Set<Identifier>, name: Identifier): Node[] {
	if (followed.has(name)) {
		return [];
	}

	followed.add(name);

	return declarationReferences(reader.ts, reader.checker, [name.getSourceFile()], name);
}
