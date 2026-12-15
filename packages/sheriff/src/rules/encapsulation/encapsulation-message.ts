import type { ModuleInfo } from "../../module";

/** Sheriff's message for an import that reaches into `module` past its public surface. */
export function encapsulationMessage(importCommand: string, module: ModuleInfo): string {
	if (module.hasBarrel) {
		return `'${importCommand}' is a deep import from a barrel module. Use the module's barrel file (index.ts) instead.`;
	}

	return `'${importCommand}' cannot be imported. It is encapsulated.`;
}
