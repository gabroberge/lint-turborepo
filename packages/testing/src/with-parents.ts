import type { ESTree } from "@oxlint/plugins";

/**
 * Sets `parent` on every node below `root`, as ESLint and Oxlint do before
 * rules run, and returns `root`. A root without a parent gets `null`, like
 * `Program`.
 */
export function withParents<T extends ESTree.Node>(root: T): T {
	if (!("parent" in root)) {
		Object.assign(root, { parent: null });
	}

	linkChildren(root);

	return root;
}

function isNode(value: unknown): value is object {
	return typeof value === "object" && value !== null && "type" in value && typeof value.type === "string";
}

function link(parent: object, child: unknown): void {
	if (isNode(child)) {
		Object.assign(child, { parent });
		linkChildren(child);
	}
}

function linkChildren(node: object): void {
	for (const [key, value] of Object.entries(node)) {
		if (key === "parent") {
			continue;
		}

		if (!Array.isArray(value)) {
			link(node, value);
			continue;
		}

		for (const child of value) {
			link(node, child);
		}
	}
}
