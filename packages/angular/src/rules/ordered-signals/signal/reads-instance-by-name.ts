import { classMemberName, instanceReferences } from "@gabroberge/oxlint-estree";
import type { ESTree } from "@oxlint/plugins";

import { isSignal } from "./is-signal";

interface ClassMembers {
	accessors: Set<string>;
	signals: Set<string>;
}

/**
 * Whether the signal `field`'s initializer, evaluated when the field
 * initializes, reaches the instance only in ways the dependency layout
 * accounts for: a read of a named member that is not an accessor, or a call
 * of a signal field, which runs no code of the class. A call of another
 * member, `this` used on its own or with a computed key, and `super` could
 * run code that reads the group, so the safe order is unknown.
 */
export function readsInstanceByName(field: ESTree.PropertyDefinition): boolean {
	if (field.value === null) {
		return true;
	}

	const members = classMembers(field.parent);

	return instanceReferences(field.value).every(
		(reference) => reference.type === "ThisExpression" && isNamedRead(reference, members)
	);
}

function classMembers(body: ESTree.Node): ClassMembers {
	const members: ClassMembers = { accessors: new Set(), signals: new Set() };
	if (body.type !== "ClassBody") {
		return members;
	}

	for (const member of body.body) {
		const name = namedMember(member);
		if (name === null) {
			continue;
		}

		if (member.type === "MethodDefinition" && member.kind === "get") {
			members.accessors.add(name);
		}

		if (member.type === "PropertyDefinition" && isSignal(member)) {
			members.signals.add(name);
		}
	}

	return members;
}

function isInvoked(member: ESTree.MemberExpression): boolean {
	const { parent } = member;

	return (
		((parent.type === "CallExpression" || parent.type === "NewExpression") && parent.callee === member) ||
		(parent.type === "TaggedTemplateExpression" && parent.tag === member)
	);
}

function isNamedRead(thisNode: ESTree.ThisExpression, members: ClassMembers): boolean {
	const member = thisNode.parent;
	if (member.type !== "MemberExpression" || member.object !== thisNode) {
		return false;
	}

	const name = classMemberName(member);
	if (name === null || members.accessors.has(name)) {
		return false;
	}

	return members.signals.has(name) || !isInvoked(member);
}

function namedMember(member: ESTree.ClassElement): string | null {
	if (member.type !== "MethodDefinition" && member.type !== "PropertyDefinition") {
		return null;
	}

	return classMemberName(member);
}
