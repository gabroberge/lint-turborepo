import type { ESTree } from "@oxlint/plugins";

import type { ControllerEntry } from "../handler/handler";

export interface ClassFrame extends ControllerFrame {
	isController: boolean;
}

export interface ControllerFrame {
	entries: ControllerEntry[];
	node: ESTree.Class;
}

export interface WalkState {
	classStack: ClassFrame[];
}

export function createWalkState(): WalkState {
	return {
		classStack: []
	};
}
